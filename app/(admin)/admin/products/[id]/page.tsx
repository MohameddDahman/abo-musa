"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Plus, X, Upload, Trash2 } from "lucide-react";

const CATEGORIES = [
  "jalabia", "perfume", "oud", "sibha", "underwear", "accessories", "footwear",
] as const;

const GENDERS = ["male", "female", "unisex"] as const;

type SizeRow = { size: string; stock: string };

export default function EditProductPage() {
  const params = useParams();
  const productId = params.id as Id<"products">;
  const product = useQuery(api.products.getProduct, { productId });

  if (product === undefined) {
    return <p className="text-sm text-muted-foreground">Loading product...</p>;
  }

  if (product === null) {
    return (
      <div>
        <p className="text-sm text-muted-foreground mb-4">Product not found.</p>
        <Link href="/admin/products" className="text-sm text-accent hover:underline">
          ← Back to Products
        </Link>
      </div>
    );
  }

  // Pass loaded product data directly as initial props
  return <EditProductForm product={product} productId={productId} />;
}

type ProductData = NonNullable<ReturnType<typeof useQuery<typeof api.products.getProduct>>>;

function EditProductForm({
  product,
  productId,
}: {
  product: ProductData;
  productId: Id<"products">;
}) {
  const router = useRouter();
  const generateUploadUrl = useMutation(api.products.generateUploadUrl);
  const updateProduct = useMutation(api.products.updateProduct);
  const deleteProduct = useMutation(api.products.deleteProduct);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize form state directly from loaded product
  const [form, setForm] = useState({
    name: product.name,
    description: product.description,
    price: String(product.price),
    category: product.category,
    gender: product.gender,
    stock: String(product.stock),
  });

  const [existingImage] = useState<string | null>(product.image ?? null);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null);

  const initialSizes = product.sizes && product.sizes.length > 0;
  const [hasSizes, setHasSizes] = useState(initialSizes);
  const [sizeRows, setSizeRows] = useState<SizeRow[]>(
    initialSizes
      ? product.sizes!.map((s) => ({ size: s.size, stock: String(s.stock) }))
      : [{ size: "", stock: "" }]
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewImageFile(file);
    setNewImagePreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: "" }));
  }

  function clearNewImage() {
    setNewImageFile(null);
    setNewImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function addSizeRow() {
    setSizeRows((prev) => [...prev, { size: "", stock: "" }]);
  }

  function removeSizeRow(index: number) {
    setSizeRows((prev) => prev.filter((_, i) => i !== index));
  }

  function updateSizeRow(index: number, field: keyof SizeRow, value: string) {
    setSizeRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  }

  function validate() {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Required";
    if (!form.description.trim()) newErrors.description = "Required";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0)
      newErrors.price = "Enter a valid price";
    if (!form.category) newErrors.category = "Required";
    if (!form.gender) newErrors.gender = "Required";
    if (
      !hasSizes &&
      (!form.stock || isNaN(Number(form.stock)) || Number(form.stock) < 0)
    )
      newErrors.stock = "Enter a valid stock number";

    if (hasSizes) {
      const validRows = sizeRows.filter((r) => r.size.trim());
      if (validRows.length === 0) newErrors.sizes = "Add at least one size";
      for (const row of sizeRows) {
        if (row.size.trim() && (row.stock === "" || isNaN(Number(row.stock)))) {
          newErrors.sizes = "Every size needs a valid stock number";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      let imageStorageId: Id<"_storage"> | undefined;

      if (newImageFile) {
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": newImageFile.type },
          body: newImageFile,
        });
        if (!result.ok) throw new Error("Image upload failed");
        const { storageId } = await result.json();
        imageStorageId = storageId as Id<"_storage">;
      }

      const sizes = hasSizes
        ? sizeRows
            .filter((r) => r.size.trim())
            .map((r) => ({ size: r.size.trim(), stock: Number(r.stock) }))
        : undefined;

      const totalStock = hasSizes
        ? (sizes ?? []).reduce((sum, s) => sum + s.stock, 0)
        : Number(form.stock);

      await updateProduct({
        productId,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category as (typeof CATEGORIES)[number],
        gender: form.gender as (typeof GENDERS)[number],
        imageStorageId,
        stock: totalStock,
        sizes,
      });

      router.push("/admin/products");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Something went wrong updating the product."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteProduct({ productId });
      router.push("/admin/products");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <Link
          href="/admin/products"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Back to Products
        </Link>

        {confirmDelete ? (
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Delete this product?</span>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="text-xs text-red-500 hover:underline disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Confirm"}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-xs text-muted-foreground hover:underline"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-red-500 transition-colors w-fit"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            Delete Product
          </button>
        )}
      </div>

      <h1 className="text-xl sm:text-2xl font-serif text-foreground mb-6 sm:mb-8">
        Edit Product
      </h1>

      <form onSubmit={handleSubmit} className="max-w-2xl">
        {/* Image */}
        <div className="mb-6">
          <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
            Product Image
          </label>

          <div className="relative w-32 h-32 sm:w-40 sm:h-40 bg-surface border border-border overflow-hidden">
            {newImagePreview ? (
              <>
                <Image src={newImagePreview} alt="New preview" fill className="object-cover" />
                <button
                  type="button"
                  onClick={clearNewImage}
                  className="absolute top-2 right-2 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
                  aria-label="Cancel new image"
                >
                  <X className="w-3.5 h-3.5 text-white" strokeWidth={2} />
                </button>
              </>
            ) : existingImage ? (
              <Image src={existingImage} alt={form.name} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                No image
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 text-xs text-accent hover:underline mt-3"
          >
            <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
            {existingImage ? "Replace image" : "Upload image"}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div className="sm:col-span-2">
            <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
              Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className={`w-full border-b py-3 text-sm bg-transparent text-foreground focus:outline-none transition-colors ${
                errors.name ? "border-red-400" : "border-border focus:border-foreground"
              }`}
            />
            {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={3}
              className={`w-full border-b py-3 text-sm bg-transparent text-foreground focus:outline-none transition-colors resize-none ${
                errors.description ? "border-red-400" : "border-border focus:border-foreground"
              }`}
            />
            {errors.description && (
              <p className="text-[11px] text-red-500 mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
              Price
            </label>
            <input
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) => handleChange("price", e.target.value)}
              className={`w-full border-b py-3 text-sm bg-transparent text-foreground focus:outline-none transition-colors ${
                errors.price ? "border-red-400" : "border-border focus:border-foreground"
              }`}
            />
            {errors.price && <p className="text-[11px] text-red-500 mt-1">{errors.price}</p>}
          </div>

          <div>
            <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => handleChange("category", e.target.value)}
              className={`w-full border-b py-3 text-sm bg-transparent text-foreground focus:outline-none transition-colors ${
                errors.category ? "border-red-400" : "border-border focus:border-foreground"
              }`}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="capitalize">
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
              Gender
            </label>
            <select
              value={form.gender}
              onChange={(e) => handleChange("gender", e.target.value)}
              className={`w-full border-b py-3 text-sm bg-transparent text-foreground focus:outline-none transition-colors ${
                errors.gender ? "border-red-400" : "border-border focus:border-foreground"
              }`}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g} className="capitalize">
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sizes toggle */}
        <div className="mb-6">
          <label className="flex items-center gap-3 cursor-pointer w-fit mb-4">
            <input
              type="checkbox"
              checked={hasSizes}
              onChange={(e) => setHasSizes(e.target.checked)}
              className="accent-accent w-4 h-4"
            />
            <span className="text-sm text-foreground">This product has sizes</span>
          </label>

          {hasSizes ? (
            <div className="space-y-3">
              {sizeRows.map((row, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input
                    type="text"
                    value={row.size}
                    onChange={(e) => updateSizeRow(i, "size", e.target.value)}
                    placeholder="Size (e.g. M)"
                    className="w-24 sm:w-32 border-b border-border py-2 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors"
                  />
                  <input
                    type="number"
                    value={row.stock}
                    onChange={(e) => updateSizeRow(i, "stock", e.target.value)}
                    placeholder="Stock"
                    className="w-20 sm:w-24 border-b border-border py-2 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors"
                  />
                  {sizeRows.length > 1 && (
                    <button type="button" onClick={() => removeSizeRow(i)} aria-label="Remove size">
                      <X className="w-4 h-4 text-muted-foreground hover:text-red-500 transition-colors" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addSizeRow}
                className="flex items-center gap-1.5 text-xs text-accent hover:underline"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                Add another size
              </button>
              {errors.sizes && <p className="text-[11px] text-red-500">{errors.sizes}</p>}
            </div>
          ) : (
            <div>
              <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                Stock
              </label>
              <input
                type="number"
                value={form.stock}
                onChange={(e) => handleChange("stock", e.target.value)}
                className={`w-full max-w-[200px] border-b py-3 text-sm bg-transparent text-foreground focus:outline-none transition-colors ${
                  errors.stock ? "border-red-400" : "border-border focus:border-foreground"
                }`}
              />
              {errors.stock && <p className="text-[11px] text-red-500 mt-1">{errors.stock}</p>}
            </div>
          )}
        </div>

        {submitError && <p className="text-sm text-red-500 mb-4">{submitError}</p>}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
          <Link
            href="/admin/products"
            className="px-8 py-3 border border-border text-foreground text-xs tracking-widest uppercase hover:border-foreground transition-colors text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}