// app/(storefront)/page.tsx
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = ["perfume", "jalabia", "oud", "sibha", "footwear", "accessories"] as const;
const PRODUCTS_PER_PAGE = 6;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export default function AllCollectionsPage() {
  const products = useQuery(api.products.getProducts);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [slideIndex, setSlideIndex] = useState(0);
  const [sortBy, setSortBy] = useState<SortValue>("newest");
  const [sortOpen, setSortOpen] = useState(false);

  const heroSlides = products?.slice(0, 2);

  useEffect(() => {
    if (!heroSlides || heroSlides.length < 2) return;
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [heroSlides]);

  function toggleCategory(category: string) {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
    setCurrentPage(1);
  }

  function clearCategories() {
    setSelectedCategories([]);
    setCurrentPage(1);
  }

  function selectSort(value: SortValue) {
    setSortBy(value);
    setCurrentPage(1);
    setSortOpen(false);
  }

  const filteredProducts = products
    ?.filter((p) =>
      selectedCategories.length === 0 ? true : selectedCategories.includes(p.category)
    )
    .slice()
    .sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "newest":
        default:
          return b._creationTime - a._creationTime;
      }
    });

  const totalPages = filteredProducts
    ? Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
    : 0;

  const paginatedProducts = filteredProducts?.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  const spotlightProduct = products?.[2] ?? products?.[0];

  return (
    <div>
      {/* Hero slideshow */}
      <header className="relative w-full h-[75vh] sm:h-[85vh] bg-foreground overflow-hidden">
        <AnimatePresence mode="wait">
          {heroSlides && heroSlides[slideIndex] && (
            <motion.div
              key={heroSlides[slideIndex]._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="absolute inset-0"
            >
              <div className="absolute inset-0 bg-black/30 z-10" />
              {heroSlides[slideIndex].image ? (
                <Image
                  src={heroSlides[slideIndex].image}
                  alt={heroSlides[slideIndex].name}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-foreground" />
              )}
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6">
                <motion.span
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.7 }}
                  className="text-xs tracking-[0.3em] uppercase text-white/70 mb-4"
                >
                  New Arrival
                </motion.span>
                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.7 }}
                  className="text-4xl sm:text-5xl md:text-6xl font-serif text-white mb-8"
                >
                  {heroSlides[slideIndex].name}
                </motion.h1>
                <motion.a
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.7 }}
                  href="#collections"
                  className="px-8 sm:px-10 py-3 sm:py-4 bg-white text-foreground text-xs tracking-widest uppercase hover:bg-white/90 transition-colors"
                >
                  Discover Collection
                </motion.a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {heroSlides && heroSlides.length > 1 && (
          <div className="absolute bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 z-30 flex gap-4">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlideIndex(i)}
                className={`w-10 sm:w-12 h-0.5 transition-opacity ${
                  i === slideIndex ? "bg-white opacity-100" : "bg-white opacity-40"
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        )}
      </header>

      {/* Main content — px-8 to match Navbar exactly, no max-w/mx-auto centering */}
      <main id="collections" className="px-8 py-16 sm:py-24 flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* Sidebar — categories only */}
        <aside className="w-full lg:w-56 shrink-0">
          <div className="lg:sticky lg:top-28">
            <h3 className="text-xs tracking-widest uppercase text-foreground mb-6">
              Categories
            </h3>
            <div className="flex flex-row flex-wrap lg:flex-col gap-x-5 gap-y-3 lg:gap-3">
              {CATEGORIES.map((category) => {
                const isActive = selectedCategories.includes(category);
                return (
                  <button
                    key={category}
                    onClick={() => toggleCategory(category)}
                    className={`text-left text-sm capitalize whitespace-nowrap transition-colors ${
                      isActive
                        ? "text-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Product content */}
        <div className="flex-1 min-w-0">
          {/* Filter/sort bar */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-10 border-b border-border pb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif text-foreground mb-1">
                Curated Collection
              </h2>
              <p className="text-sm text-muted-foreground">
                {filteredProducts === undefined
                  ? "Loading..."
                  : `Displaying ${filteredProducts.length} exclusive pieces`}
              </p>
            </div>

            {/* Custom sort dropdown */}
            <div className="relative flex items-center gap-3 text-xs tracking-widest uppercase text-muted-foreground">
              <span className="shrink-0">Sort By</span>
              <button
                onClick={() => setSortOpen((prev) => !prev)}
                className="flex items-center gap-2 text-foreground font-medium normal-case text-sm py-1"
              >
                {SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
                <svg
                  className={`w-3.5 h-3.5 transition-transform ${sortOpen ? "rotate-180" : ""}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {sortOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setSortOpen(false)}
                  />
                  <div className="absolute top-full right-0 mt-2 w-56 bg-surface border border-border shadow-sm z-50">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => selectSort(opt.value)}
                        className={`w-full text-left px-4 py-3 text-sm normal-case tracking-normal transition-colors ${
                          sortBy === opt.value
                            ? "text-foreground font-medium bg-background"
                            : "text-muted-foreground hover:text-foreground hover:bg-background"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Active filter pills */}
          {selectedCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-8 -mt-4">
              {selectedCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className="flex items-center gap-1.5 text-xs capitalize text-foreground border border-border px-3 py-1.5 hover:border-foreground transition-colors"
                >
                  {category}
                  <span className="text-muted-foreground">×</span>
                </button>
              ))}
              <button
                onClick={clearCategories}
                className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors"
              >
                Clear all
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 mb-12">
            {filteredProducts?.length === 0 && (
              <p className="text-muted-foreground col-span-full">No products found.</p>
            )}

            {paginatedProducts?.map((product, i) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.1 }}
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
                    <p className="text-xs text-foreground">{product.price.toFixed(2)} LE</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Artisan spotlight */}
          {spotlightProduct && (
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-12 bg-surface p-6 sm:p-10 md:p-16 mb-16"
            >
              <div>
                <span className="text-xs tracking-[0.3em] uppercase text-accent mb-4 block">
                  Artisanship
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif text-foreground mb-6 leading-tight">
                  The Hands Behind the Heritage
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed mb-8">
                  Every Maison Elite piece is the result of hours of
                  meticulous handwork. Our artisans preserve techniques
                  passed down through generations, blending heritage
                  craftsmanship with modern form.
                </p>
                <Link
                  href="/heritage"
                  className="inline-block border-b border-foreground pb-1 text-xs tracking-widest uppercase hover:text-accent hover:border-accent transition-colors"
                >
                  Read Their Story
                </Link>
              </div>
              <div className="relative w-full aspect-[4/5] overflow-hidden order-first lg:order-last">
                {spotlightProduct.image ? (
                  <Image
                    src={spotlightProduct.image}
                    alt={spotlightProduct.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-background" />
                )}
              </div>
            </motion.section>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 border-t border-border pt-10">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 flex items-center justify-center text-foreground disabled:opacity-30 disabled:cursor-not-allowed hover:text-accent transition-colors"
                aria-label="Previous page"
              >
                ‹
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 flex items-center justify-center text-xs tracking-wide transition-colors ${
                    currentPage === page
                      ? "text-accent font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {String(page).padStart(2, "0")}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-8 h-8 flex items-center justify-center text-foreground disabled:opacity-30 disabled:cursor-not-allowed hover:text-accent transition-colors"
                aria-label="Next page"
              >
                ›
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}