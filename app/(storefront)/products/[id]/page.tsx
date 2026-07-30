// app/products/[id]/page.tsx
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import Image from "next/image";
import Link from "next/link";
import { useContext, useState } from "react";
import { CartContext } from "@/context/CartContext";

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as Id<"products">;

  const productData = useQuery(api.products.getProduct, { productId });
  const allProducts = useQuery(api.products.getProducts);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const cartContext = useContext(CartContext);
  if (!cartContext) {
    throw new Error("ProductDetailPage must be used within a CartProvider");
  }
  const { addItem } = cartContext;

  if (productData === undefined) {
    return (
      <div className="px-6 sm:px-8 py-16">
        <p className="text-sm text-muted-foreground">Loading product...</p>
      </div>
    );
  }

  if (productData === null) {
    return (
      <div className="px-6 sm:px-8 py-16">
        <p className="text-sm text-muted-foreground">Product not found.</p>
      </div>
    );
  }

  const product = productData;

  const related = allProducts
    ?.filter((p) => p._id !== product._id)
    .sort(
      (a, b) =>
        (a.category === product.category ? 0 : 1) -
        (b.category === product.category ? 0 : 1)
    )
    .slice(0, 4);

  const hasSizes = product.sizes && product.sizes.length > 0;
  const selectedSizeStock = product.sizes?.find((s) => s.size === selectedSize)?.stock ?? null;
  const canAddToCart = hasSizes
    ? selectedSize !== null && (selectedSizeStock ?? 0) > 0
    : product.stock > 0;

  function handleAddToCart() {
    if (!canAddToCart) return;
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: hasSizes ? selectedSize! : undefined,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  }

  return (
    <div className="px-6 sm:px-8 py-10 sm:py-16">
      {/* Breadcrumb */}
      <p className="text-[11px] sm:text-xs tracking-widest text-muted-foreground uppercase mb-6 sm:mb-10">
        Collections / <span className="text-foreground">{product.category}</span>
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[700px_1fr] gap-8 lg:gap-20 mb-16 sm:mb-24 lg:mb-32">
        {/* Image */}
        <div className="relative w-full aspect-square bg-surface overflow-hidden">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 700px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
              No image
            </div>
          )}
        </div>

        {/* Details */}
        <div className="max-w-md lg:pt-4">
          <p className="text-xs tracking-widest text-accent font-medium mb-2 uppercase">
            {product.category}
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif text-foreground mb-3 sm:mb-4 leading-snug">
            {product.name}
          </h1>
          <p className="text-base sm:text-lg text-foreground mb-5 sm:mb-7">
            ${product.price.toFixed(2)}
          </p>

          {hasSizes && (
            <div className="mb-5 sm:mb-7">
              <p className="text-xs tracking-widest text-foreground uppercase mb-3">
                Select Size
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes!.map(({ size, stock }) => (
                  <button
                    key={size}
                    disabled={stock === 0}
                    onClick={() => setSelectedSize(size)}
                    className={`w-10 h-10 sm:w-11 sm:h-11 border text-sm transition-colors ${
                      selectedSize === size
                        ? "border-foreground bg-foreground text-surface"
                        : stock === 0
                        ? "border-border text-muted-foreground opacity-40 cursor-not-allowed"
                        : "border-border text-foreground hover:border-foreground"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {selectedSize && (
                <p className="text-xs text-muted-foreground mt-2">
                  {selectedSizeStock! > 0 ? "In stock" : "Out of stock in this size"}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2 mb-7 sm:mb-9">
            <button
              disabled={!canAddToCart}
              onClick={handleAddToCart}
              className={`w-full py-3 text-xs tracking-widest uppercase disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                justAdded
                  ? "bg-accent text-white"
                  : "bg-foreground text-surface hover:opacity-90"
              }`}
            >
              {justAdded
                ? "Added to Cart ✓"
                : hasSizes && !selectedSize
                ? "Select a Size"
                : canAddToCart
                ? "Add to Cart"
                : "Out of Stock"}
            </button>
            <button className="w-full py-3 border border-border text-foreground text-xs tracking-widest uppercase hover:border-foreground transition-colors">
              Enquire Bespoke Tailoring
            </button>
          </div>

          <div>
            <p className="text-xs tracking-widest text-foreground uppercase mb-3">
              Description
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              {product.description}
            </p>
            {!hasSizes && (
              <p className="text-xs text-muted-foreground">
                {product.stock > 0 ? "In stock" : "Currently unavailable"}
              </p>
            )}
          </div>
        </div>
      </div>

      {related && related.length > 0 && (
        <div className="border-t border-border pt-10 sm:pt-16">
          <h2 className="text-center italic font-serif text-base sm:text-lg text-foreground mb-8 sm:mb-10">
            Refine the Aesthetic
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {related.map((item) => (
              <Link key={item._id} href={`/products/${item._id}`} className="group">
                <div className="relative w-full aspect-square bg-surface overflow-hidden mb-3">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 260px"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                      No image
                    </div>
                  )}
                </div>
                <p className="text-[10px] tracking-widest text-accent uppercase mb-1">
                  {item.category}
                </p>
                <h3 className="font-serif text-xs text-foreground mb-1 leading-snug">
                  {item.name}
                </h3>
                <p className="text-[11px] text-muted-foreground">${item.price.toFixed(2)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}