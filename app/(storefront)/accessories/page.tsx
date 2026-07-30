// app/(storefront)/accessories/page.tsx
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const MATERIALS = [
  { name: "Ebony", desc: "Dense, dark, and hand-polished — the foundation of our prayer beads." },
  { name: "Amber", desc: "Warm fossilized resin, prized for its honeyed glow and weight." },
  { name: "Silver", desc: "Hand-hammered accents and clasps, oxidized for a heritage finish." },
  { name: "Sandalwood", desc: "Fragrant and light, carrying scent long after it's been worn." },
];

export default function AccessoriesPage() {
  const products = useQuery(api.products.getProducts);
  const accessories = products?.filter(
    (p) => p.category === "accessories" || p.category === "sibha"
  );
  const heroImage = accessories?.[0]?.image;

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const midY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "55%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <div>
      {/* Hero — layered scroll parallax */}
      <div ref={heroRef} className="relative h-[70vh] sm:h-[80vh] md:h-[90vh] overflow-hidden bg-foreground">
        <motion.div style={{ y: bgY }} className="absolute inset-0 scale-110">
          {heroImage ? (
            <Image
              src={heroImage}
              alt="Accessories"
              fill
              className="object-cover opacity-40"
            />
          ) : (
            <div className="w-full h-full bg-foreground" />
          )}
        </motion.div>

        <motion.div
          style={{ y: midY }}
          className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/80"
        />

        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 sm:px-8"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-[10px] sm:text-xs tracking-[0.3em] text-white/60 uppercase mb-3 sm:mb-4"
          >
            Abu Musa
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif text-white leading-tight"
          >
            Accessories
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mt-6 sm:mt-8 max-w-xs sm:max-w-md text-sm text-white/70 italic"
          >
            Hand-finished prayer beads and heritage details, carried close
            and made to last generations.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="hidden sm:block absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] tracking-widest uppercase text-white/50 z-10"
        >
          Scroll to Explore
        </motion.div>
      </div>

      {/* The Materials — scroll-triggered staggered reveal */}
      <div className="px-6 sm:px-8 py-16 sm:py-20 md:py-24 border-t border-border">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center italic font-serif text-xl sm:text-2xl text-foreground mb-10 sm:mb-16"
        >
          The Materials
        </motion.h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-8 gap-y-10 max-w-5xl mx-auto">
          {MATERIALS.map((material, i) => (
            <motion.div
              key={material.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="text-center"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 rounded-full border border-accent flex items-center justify-center">
                <span className="text-accent text-xs tracking-widest uppercase">
                  {material.name.slice(0, 2)}
                </span>
              </div>
              <h3 className="font-serif text-base sm:text-lg text-foreground mb-2">{material.name}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{material.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Product grid — cascading scroll reveal */}
      <div className="px-6 sm:px-8 py-16 sm:py-20 md:py-24 border-t border-border">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center font-serif text-2xl sm:text-3xl text-foreground mb-10 sm:mb-16"
        >
          The Collection
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-8">
          {accessories === undefined && (
            <p className="text-muted-foreground col-span-full text-center">Loading...</p>
          )}
          {accessories?.length === 0 && (
            <p className="text-muted-foreground col-span-full text-center">
              No accessories available yet.
            </p>
          )}
          {accessories?.map((product, i) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1, ease: "easeOut" }}
            >
              <Link href={`/products/${product._id}`} className="group block">
                <div className="aspect-square bg-surface overflow-hidden mb-4 relative">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
                      No image
                    </div>
                  )}
                </div>
                <p className="text-xs tracking-widest text-accent font-medium mb-1 uppercase">
                  {product.category}
                </p>
                <h3 className="font-serif text-base sm:text-lg text-foreground mb-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground">${product.price.toFixed(2)}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}