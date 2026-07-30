// app/jalabias/page.tsx
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

import SmokeShader from "@/components/SmokeShader";
import MistTrail from "@/components/MistTrail";

const GENDER_FILTERS = [
  { label: "All", value: "all" },
  { label: "Men", value: "male" },
  { label: "Women", value: "female" },
];

export default function JalabiasPage() {
  const allProducts = useQuery(api.products.getProducts);
  const [genderFilter, setGenderFilter] = useState("all");

  const jalabias = allProducts?.filter(
    (p) =>
      p.category === "jalabia" &&
      (genderFilter === "all" || p.gender === genderFilter)
  );

  const firstHalf = jalabias?.slice(0, Math.ceil((jalabias?.length ?? 0) / 2));
  const secondHalf = jalabias?.slice(Math.ceil((jalabias?.length ?? 0) / 2));
  const spotlightImage = jalabias?.[0]?.image;

  return (
    <div className="relative">
      
      <MistTrail />

      {/* Hero — WebGL smoke shader */}
      <header className="relative h-[90vh] w-full flex items-center justify-center overflow-hidden bg-black">
        <div className="absolute inset-0 w-full h-full opacity-70">
          <SmokeShader />
        </div>

        <div className="relative z-10 text-center px-8">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-xs uppercase tracking-[0.3em] mb-6 block text-white/60"
          >
            The Artisanal Collection
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-6xl md:text-7xl font-serif text-white leading-tight"
          >
            The Jalabia Collection
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="max-w-xl mx-auto mt-8 text-white/70 italic"
          >
            Heritage &amp; craftsmanship woven into every thread — a dialogue
            between ancient soul and modern form.
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="mt-16 flex justify-center"
          >
            <div className="w-px h-16 bg-white/20 animate-bounce" />
          </motion.div>
        </div>
      </header>

      {/* Sticky filter bar */}
      <div className="sticky top-0 z-30 bg-surface/90 backdrop-blur-sm border-b border-border py-4 px-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex gap-8 text-xs tracking-widest uppercase">
            {GENDER_FILTERS.map((f) => (
              <button
                key={f.value}
                data-cursor-hover
                onClick={() => setGenderFilter(f.value)}
                className={`pb-1 border-b transition-colors ${
                  genderFilter === f.value
                    ? "text-foreground border-foreground"
                    : "text-muted-foreground border-transparent hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Editorial staggered grid — first half */}
      <section className="py-24 px-8 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-32">
          {firstHalf === undefined && (
            <p className="text-muted-foreground col-span-2 text-center">
              Loading...
            </p>
          )}
          {firstHalf?.map((product, i) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className={`flex flex-col group ${i % 2 === 1 ? "md:mt-32" : ""}`}
            >
              <Link
                href={`/products/${product._id}`}
                data-cursor-hover
                className="aspect-[3/4] overflow-hidden bg-surface relative block"
              >
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
                    No image
                  </div>
                )}
                <div className="absolute inset-0 bg-foreground/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <span className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-foreground text-surface px-8 py-3 text-xs tracking-widest uppercase opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                  View Details
                </span>
              </Link>
              <div className="mt-8 text-center">
                <h3 className="text-xl font-serif text-foreground">
                  {product.name}
                </h3>
                <p className="text-[11px] text-muted-foreground mt-2 tracking-widest uppercase">
                  {product.category} / {product.gender}
                </p>
                <p className="mt-4 text-sm text-accent">
                  {product.price.toFixed(2)} LE
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Texture & Drape spotlight */}
      {spotlightImage && (
        <section className="bg-foreground text-surface py-24 overflow-hidden">
          <div className="max-w-6xl mx-auto px-8 grid md:grid-cols-2 items-center gap-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
            >
              <span className="text-xs tracking-widest uppercase text-accent">
                Texture &amp; Drape
              </span>
              <h2 className="text-4xl md:text-5xl font-serif mt-6 leading-tight">
                The Sculptural Fabric
              </h2>
              <p className="mt-8 text-white/70 leading-relaxed">
                Experience the heavy fall of premium linen and the crisp
                architectural structure of our hand-finished weaves. Every
                fold is intentional, designed to flow with grace and command
                presence.
              </p>
              <button
                data-cursor-hover
                className="mt-12 border border-accent text-accent px-10 py-4 text-xs tracking-widest uppercase hover:bg-accent hover:text-foreground transition-all duration-500"
              >
                Discover Our Ateliers
              </button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.9 }}
              className="relative h-[500px]"
            >
              <Image
                src={spotlightImage}
                alt="Texture spotlight"
                fill
                className="object-cover opacity-90"
              />
            </motion.div>
          </div>
        </section>
      )}

      {/* Editorial staggered grid — second half */}
      {secondHalf && secondHalf.length > 0 && (
        <section className="py-24 px-8 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-32">
            {secondHalf.map((product, i) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className={`flex flex-col group ${i % 2 === 1 ? "md:mt-32" : ""}`}
              >
                <Link
                  href={`/products/${product._id}`}
                  data-cursor-hover
                  className="aspect-[3/4] overflow-hidden bg-surface relative block"
                >
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
                      No image
                    </div>
                  )}
                  <div className="absolute inset-0 bg-foreground/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <span className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-foreground text-surface px-8 py-3 text-xs tracking-widest uppercase opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                    View Details
                  </span>
                </Link>
                <div className="mt-8 text-center">
                  <h3 className="text-xl font-serif text-foreground">
                    {product.name}
                  </h3>
                  <p className="text-[11px] text-muted-foreground mt-2 tracking-widest uppercase">
                    {product.category} / {product.gender}
                  </p>
                  <p className="mt-4 text-sm text-accent">
                    {product.price.toFixed(2)} LE
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}