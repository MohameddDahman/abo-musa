"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Plus, X, Upload } from "lucide-react";

const CATEGORIES = [
  "jalabia", "perfume", "oud", "sibha", "underwear", "accessories", "footwear",
] as const;

const GENDERS = ["male", "female", "unisex"] as const;

type SizeRow = { size: string; stock: string };

export default function NewProductPage() {
  const router = useRouter();
  const generateUploadUrl = useMutation(api.products.generateUploadUrl);
  const createProduct = useMutation(api.products.createProduct);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "" as (typeof CATEGORIES)[number] | "",
    gender: "" as (typeof GENDERS)[number] | "",
    stock: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [hasSizes, setHasSizes] = useState(false);
  const [sizeRows, setSizeRows] = useState<SizeRow[]>([{ size: "", stock: "" }]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: "" }));
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview(null);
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
    if (!imageFile) newErrors.image = "Please upload an image";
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
    if (!validate() || !imageFile) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": imageFile.type },
        body: imageFile,
      });

      if (!result.ok) throw new Error("Image upload failed");

      const { storageId } = await result.json();

      const sizes = hasSizes
        ? sizeRows
            .filter((r) => r.size.trim())
            .map((r) => ({ size: r.size.trim(), stock: Number(r.stock) }))
        : undefined;

      const totalStock = hasSizes
        ? (sizes ?? []).reduce((sum, s) => sum + s.stock, 0)
        : Number(form.stock);

      const productId = await createProduct({
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category as (typeof CATEGORIES)[number],
        gender: form.gender as (typeof GENDERS)[number],
        imageStorageId: storageId,
        stock: totalStock,
        sizes,
      });

      router.push(`/admin/products/${productId}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Something went wrong creating the product."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <Link
        href="/admin/products"
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 sm:mb-8 w-fit"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Back to Products
      </Link>

      <h1 className="text-xl sm:text-2xl font-serif text-foreground mb-6 sm:mb-8">
        Add Product
      </h1>

      <form onSubmit={handleSubmit} className="max-w-2xl">
        {/* Image upload */}
        <div className="mb-6">
          <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
            Product Image
          </label>

          {imagePreview ? (
            <div className="relative w-32 h-32 sm:w-40 sm:h-40 bg-surface border border-border overflow-hidden">
              <Image src={imagePreview} alt="Preview" fill className="object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-2 right-2 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
                aria-label="Remove image"
              >
                <X className="w-3.5 h-3.5 text-white" strokeWidth={2} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`w-32 h-32 sm:w-40 sm:h-40 border-2 border-dashed flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground hover:border-foreground transition-colors ${
                errors.image ? "border-red-400" : "border-border"
              }`}
            >
              <Upload className="w-5 h-5" strokeWidth={1.5} />
              <span className="text-xs">Upload image</span>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          {errors.image && <p className="text-[11px] text-red-500 mt-2">{errors.image}</p>}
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
              placeholder="e.g. Oud Imperial"
              className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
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
              placeholder="Describe the product..."
              rows={3}
              className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors resize-none ${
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
              placeholder="0.00"
              className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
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
              <option value="" disabled>
                Select category
              </option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="capitalize">
                  {c}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-[11px] text-red-500 mt-1">{errors.category}</p>
            )}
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
              <option value="" disabled>
                Select gender
              </option>
              {GENDERS.map((g) => (
                <option key={g} value={g} className="capitalize">
                  {g}
                </option>
              ))}
            </select>
            {errors.gender && (
              <p className="text-[11px] text-red-500 mt-1">{errors.gender}</p>
            )}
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
            <span className="text-sm text-foreground">
              This product has sizes (e.g. jalabia, footwear)
            </span>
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
                    <button
                      type="button"
                      onClick={() => removeSizeRow(i)}
                      aria-label="Remove size"
                    >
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
              {errors.sizes && (
                <p className="text-[11px] text-red-500">{errors.sizes}</p>
              )}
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
                placeholder="0"
                className={`w-full max-w-[200px] border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
                  errors.stock ? "border-red-400" : "border-border focus:border-foreground"
                }`}
              />
              {errors.stock && (
                <p className="text-[11px] text-red-500 mt-1">{errors.stock}</p>
              )}
            </div>
          )}
        </div>

        {submitError && (
          <p className="text-sm text-red-500 mb-4">{submitError}</p>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Uploading & Creating..." : "Create Product"}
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