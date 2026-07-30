// app/admin/products/page.tsx
"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

const CATEGORY_FILTERS = [
  "all",
  "jalabia",
  "perfume",
  "oud",
  "sibha",
  "underwear",
  "accessories",
  "footwear",
] as const;

export default function AdminProductsPage() {
  const products = useQuery(api.products.getProducts);
  const deleteProduct = useMutation(api.products.deleteProduct);

  const [categoryFilter, setCategoryFilter] =
    useState<(typeof CATEGORY_FILTERS)[number]>("all");
  const [deletingId, setDeletingId] = useState<Id<"products"> | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<Id<"products"> | null>(null);

  const filteredProducts = products?.filter((p) =>
    categoryFilter === "all" ? true : p.category === categoryFilter
  );

  function getStock(product: NonNullable<typeof products>[number]) {
    if (product.sizes && product.sizes.length > 0) {
      return product.sizes.reduce((sum, s) => sum + s.stock, 0);
    }
    return product.stock;
  }

  async function handleDelete(productId: Id<"products">) {
    setDeletingId(productId);
    try {
      await deleteProduct({ productId });
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif text-foreground mb-1">Products</h1>
          <p className="text-sm text-muted-foreground">
            {products === undefined
              ? "Loading..."
              : `${products.length} product${products.length === 1 ? "" : "s"} total`}
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-foreground text-surface text-sm hover:opacity-90 transition-opacity w-fit"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          Add Product
        </Link>
      </div>

      {/* Category filter tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-border overflow-x-auto">
        {CATEGORY_FILTERS.map((category) => {
          const count =
            category === "all"
              ? products?.length
              : products?.filter((p) => p.category === category).length;
          return (
            <button
              key={category}
              onClick={() => setCategoryFilter(category)}
              className={`px-3 sm:px-4 py-3 text-sm capitalize border-b-2 whitespace-nowrap shrink-0 transition-colors -mb-px ${
                categoryFilter === category
                  ? "border-foreground text-foreground font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {category} {count !== undefined && `(${count})`}
            </button>
          );
        })}
      </div>

      {/* Desktop table — hidden below md */}
      <div className="hidden md:block border border-border bg-surface">
        <div className="grid grid-cols-[60px_1fr_120px_100px_100px_100px_80px] gap-4 px-6 py-3 border-b border-border bg-background text-[11px] tracking-widest uppercase text-muted-foreground">
          <span>Image</span>
          <span>Name</span>
          <span>Category</span>
          <span>Gender</span>
          <span>Price</span>
          <span>Stock</span>
          <span></span>
        </div>

        {filteredProducts === undefined && (
          <p className="px-6 py-8 text-sm text-muted-foreground">Loading products...</p>
        )}

        {filteredProducts?.length === 0 && (
          <p className="px-6 py-8 text-sm text-muted-foreground">
            No {categoryFilter !== "all" ? categoryFilter : ""} products found.
          </p>
        )}

        {filteredProducts?.map((product) => {
          const stock = getStock(product);
          const isConfirming = confirmDeleteId === product._id;

          return (
            <div
              key={product._id}
              className="grid grid-cols-[60px_1fr_120px_100px_100px_100px_80px] gap-4 px-6 py-3 border-b border-border last:border-b-0 items-center hover:bg-background transition-colors"
            >
              <Link href={`/admin/products/${product._id}`}>
                <div className="relative w-12 h-12 bg-background overflow-hidden shrink-0">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full" />
                  )}
                </div>
              </Link>

              <Link
                href={`/admin/products/${product._id}`}
                className="min-w-0 text-sm text-foreground hover:text-accent transition-colors truncate"
              >
                {product.name}
              </Link>

              <span className="text-sm text-muted-foreground capitalize">
                {product.category}
              </span>

              <span className="text-sm text-muted-foreground capitalize">
                {product.gender}
              </span>

              <span className="text-sm text-foreground">
                ${product.price.toFixed(2)}
              </span>

              <span
                className={`text-sm ${
                  stock <= 2 ? "text-red-500" : "text-foreground"
                }`}
              >
                {stock}
              </span>

              <div className="flex justify-end">
                {isConfirming ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(product._id)}
                      disabled={deletingId === product._id}
                      className="text-xs text-red-500 hover:underline disabled:opacity-50"
                    >
                      {deletingId === product._id ? "..." : "Confirm"}
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-xs text-muted-foreground hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(product._id)}
                    aria-label="Delete product"
                  >
                    <Trash2
                      className="w-4 h-4 text-muted-foreground hover:text-red-500 transition-colors"
                      strokeWidth={1.5}
                    />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile card list — visible below md */}
      <div className="md:hidden space-y-3">
        {filteredProducts === undefined && (
          <p className="text-sm text-muted-foreground">Loading products...</p>
        )}

        {filteredProducts?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No {categoryFilter !== "all" ? categoryFilter : ""} products found.
          </p>
        )}

        {filteredProducts?.map((product) => {
          const stock = getStock(product);
          const isConfirming = confirmDeleteId === product._id;

          return (
            <div key={product._id} className="border border-border bg-surface p-3 flex gap-3 min-w-0">
              <Link href={`/admin/products/${product._id}`} className="shrink-0">
                <div className="relative w-14 h-14 bg-background overflow-hidden">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full" />
                  )}
                </div>
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  href={`/admin/products/${product._id}`}
                  className="text-sm text-foreground hover:text-accent transition-colors block truncate mb-0.5"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-muted-foreground capitalize mb-1.5 truncate">
                  {product.category} · {product.gender}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-sm text-foreground shrink-0">
                    ${product.price.toFixed(2)}
                  </span>
                  <span
                    className={`text-xs whitespace-nowrap ${
                      stock <= 2 ? "text-red-500" : "text-muted-foreground"
                    }`}
                  >
                    {stock} in stock
                  </span>
                </div>

                <div className="mt-2">
                  {isConfirming ? (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleDelete(product._id)}
                        disabled={deletingId === product._id}
                        className="text-xs text-red-500"
                      >
                        {deletingId === product._id ? "..." : "Confirm delete"}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-xs text-muted-foreground"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(product._id)}
                      className="text-xs text-muted-foreground"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}