// app/(storefront)/search/page.tsx
"use client";

import { Suspense } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

// Disable static prerendering for this route during build time
export const dynamic = "force-dynamic";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";

  const products = useQuery(api.products.getProducts);

  const results = products?.filter((p) => {
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="px-8 py-16">
      <div className="mb-12">
        <p className="text-xs tracking-widest uppercase text-muted-foreground mb-2">
          Search Results
        </p>
        <h1 className="text-3xl font-serif text-foreground mb-2">
          &ldquo;{query}&rdquo;
        </h1>
        <p className="text-sm text-muted-foreground">
          {results === undefined
            ? "Searching..."
            : `${results.length} result${results.length === 1 ? "" : "s"} found`}
        </p>
      </div>

      {results && results.length === 0 && (
        <div className="py-24 text-center">
          <p className="text-muted-foreground mb-6">
            No products matched your search.
          </p>
          <Link
            href="/"
            className="inline-block py-3 px-8 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity"
          >
            Browse All Collections
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
        {results?.map((product, i) => (
          <motion.div
            key={product._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
            className="group"
          >
            <Link href={`/products/${product._id}`}>
              <div className="relative w-full aspect-[3/4] overflow-hidden mb-3 bg-surface">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
                    No image
                  </div>
                )}
              </div>
              <div className="text-center">
                <h3 className="font-serif text-base text-foreground mb-1">
                  {product.name}
                </h3>
                <p className="text-[10px] text-accent uppercase tracking-widest mb-1.5">
                  {product.category}
                </p>
                <p className="text-xs text-foreground">
                  ${product.price.toFixed(2)}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="px-8 py-16">
          <p className="text-sm text-muted-foreground">Loading search...</p>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}