// app/fragrances/page.tsx
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import FragranceBottle3D from "@/components/FragranceBottle3D";

const NOTES = [
  { name: "Oud", desc: "Deep, resinous, and smoky — the soul of heritage perfumery." },
  { name: "Musk", desc: "Warm and skin-close, lingering long after the first breath." },
  { name: "Saffron", desc: "Spiced and golden, rare threads woven into every drop." },
  { name: "Floral", desc: "Delicate and radiant, a lightness against deeper notes." },
];

export default function FragrancesPage() {
  const products = useQuery(api.products.getProducts);
  const perfumes = products?.filter((p) => p.category === "perfume" || p.category === "oud");

  // Mouse parallax for hero text — desktop only, ignored on touch devices
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 60, damping: 20 });
  const textX = useTransform(springX, [-0.5, 0.5], [-14, 14]);
  const textY = useTransform(springY, [-0.5, 0.5], [-10, 10]);

  function handleHeroMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  return (
    <div>
      {/* Hero — 3D bottle + parallax text */}
      <div
        onMouseMove={handleHeroMouseMove}
        className="relative h-[70vh] sm:h-[80vh] md:h-[85vh] overflow-hidden bg-background"
      >
        <div className="absolute inset-0">
          <FragranceBottle3D />
        </div>

        <motion.div
          style={{ x: textX, y: textY }}
          className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6 sm:px-8"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-[10px] sm:text-xs tracking-[0.3em] text-accent uppercase mb-3 sm:mb-4"
          >
            Maison Elite
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif text-foreground mb-4 sm:mb-6"
          >
            Fragrances
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-sm text-muted-foreground max-w-xs sm:max-w-md"
          >
            Rare notes, artisanal blends, and a heritage of scent crafted for
            the modern connoisseur.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="hidden sm:block absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] tracking-widest uppercase text-muted-foreground"
        >
          Scroll to Explore
        </motion.div>
      </div>

      {/* The Notes — scroll-triggered staggered reveal */}
      <div className="px-6 sm:px-8 py-16 sm:py-20 md:py-24 border-t border-border">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center italic font-serif text-xl sm:text-2xl text-foreground mb-10 sm:mb-16"
        >
          The Notes
        </motion.h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 gap-y-10 max-w-5xl mx-auto">
          {NOTES.map((note, i) => (
            <motion.div
              key={note.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="text-center"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 rounded-full border border-accent flex items-center justify-center">
                <span className="text-accent text-xs tracking-widest uppercase">
                  {note.name.slice(0, 2)}
                </span>
              </div>
              <h3 className="font-serif text-base sm:text-lg text-foreground mb-2">{note.name}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{note.desc}</p>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {perfumes === undefined && (
            <p className="text-muted-foreground col-span-full text-center">Loading...</p>
          )}
          {perfumes?.map((product, i) => (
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
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
                <p className="text-sm text-muted-foreground">{product.price.toFixed(2)} LE</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}