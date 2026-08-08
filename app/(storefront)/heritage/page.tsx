"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRef, useContext } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { LanguageContext } from "@/context/LanguageContext";

const MILESTONE_KEYS = [
  { year: "2011", title: "milestone_2011_title" as const, text: "milestone_2011_text" as const },
  { year: "2015", title: "milestone_2015_title" as const, text: "milestone_2015_text" as const },
  { year: "2019", title: "milestone_2019_title" as const, text: "milestone_2019_text" as const },
  { year: "2024", title: "milestone_2024_title" as const, text: "milestone_2024_text" as const },
];

const PILLAR_KEYS = [
  { title: "pillar_cloth" as const, text: "pillar_cloth_desc" as const },
  { title: "pillar_embroidery" as const, text: "pillar_embroidery_desc" as const },
  { title: "pillar_sourcing" as const, text: "pillar_sourcing_desc" as const },
];

function SplitHeading({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em]">
          <motion.span initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }} className="inline-block">
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default function HeritagePage() {
  const languageContext = useContext(LanguageContext);
  if (!languageContext) throw new Error("Must be used within a LanguageProvider");
  const { t } = languageContext;

  const products = useQuery(api.products.getProducts);
  const jalabiaImage = products?.find((p) => p.category === "jalabia")?.image;
  const perfumeImage = products?.find((p) => p.category === "perfume")?.image;

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroImageY = useTransform(heroProgress, [0, 1], ["0%", "30%"]);
  const heroTextY = useTransform(heroProgress, [0, 1], ["0%", "60%"]);
  const heroOpacity = useTransform(heroProgress, [0, 0.8], [1, 0]);

  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: timelineProgress } = useScroll({ target: timelineRef, offset: ["start center", "end center"] });
  const lineHeight = useSpring(timelineProgress, { stiffness: 60, damping: 20 });

  const breakRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: breakProgress } = useScroll({ target: breakRef, offset: ["start end", "end start"] });
  const breakImageY = useTransform(breakProgress, [0, 1], ["-15%", "15%"]);

  return (
    <div>
      <div ref={heroRef} data-theme="dark" className="relative h-screen overflow-hidden bg-foreground">
        <motion.div style={{ y: heroImageY }} className="absolute inset-0">
          {jalabiaImage ? (
            <Image src={jalabiaImage} alt="Maison Elite heritage" fill className="object-cover opacity-50" />
          ) : (
            <div className="w-full h-full bg-foreground" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
        </motion.div>

        <motion.div style={{ y: heroTextY, opacity: heroOpacity }} className="relative z-10 h-full flex flex-col items-center justify-center text-center px-8">
          <span className="text-xs tracking-[0.3em] uppercase text-white/60 mb-6 block">{t("heritage_est")}</span>
          <h1 className="text-6xl md:text-7xl font-serif text-white leading-tight">
            <SplitHeading text={t("a_heritage")} />
            <br />
            <SplitHeading text={t("worth_wearing")} />
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} className="mt-8 max-w-md text-white/70 italic">
            {t("heritage_hero_sub")}
          </motion.p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 0.8 }} className="absolute bottom-10 left-1/2 -translate-x-1/2 text-[10px] tracking-widest uppercase text-white/50">
          {t("scroll_to_begin")}
        </motion.div>
      </div>

      <section className="px-8 py-32 max-w-3xl mx-auto text-center">
        <motion.p initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.8 }} className="text-2xl md:text-3xl font-serif text-foreground leading-relaxed">
          {t("intro_statement")} <span className="text-accent italic">{t("intro_statement_highlight")}</span>
        </motion.p>
      </section>

      <section ref={timelineRef} className="px-8 py-32 max-w-4xl mx-auto relative">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center italic font-serif text-2xl text-foreground mb-24">
          {t("the_journey")}
        </motion.h2>

        <div className="relative pl-12">
          <div className="absolute left-0 top-0 bottom-0 w-px bg-border" />
          <motion.div style={{ scaleY: lineHeight }} className="absolute left-0 top-0 bottom-0 w-px bg-accent origin-top" />

          <div className="flex flex-col gap-24">
            {MILESTONE_KEYS.map((milestone) => (
              <motion.div key={milestone.year} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-120px" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="relative">
                <div className="absolute -left-[52px] top-1 w-3 h-3 rounded-full bg-accent" />
                <span className="text-xs tracking-widest text-accent uppercase mb-2 block">{milestone.year}</span>
                <h3 className="text-2xl font-serif text-foreground mb-3">{t(milestone.title)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-md">{t(milestone.text)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div ref={breakRef} className="relative h-[70vh] overflow-hidden">
        <motion.div style={{ y: breakImageY }} className="absolute inset-0 -top-[15%] -bottom-[15%]">
          {perfumeImage ? (
            <Image src={perfumeImage} alt="Craftsmanship detail" fill className="object-cover" />
          ) : (
            <div className="w-full h-full bg-surface" />
          )}
        </motion.div>
        <div className="absolute inset-0 bg-black/20" />
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="relative z-10 h-full flex items-end pb-16 px-8">
          <p className="text-white text-sm tracking-widest uppercase max-w-xs">
            {t("intro_statement_highlight")}
          </p>
        </motion.div>
      </div>

      <section className="px-8 py-32 max-w-5xl mx-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center font-serif text-3xl text-foreground mb-16">
          {t("what_we_wont_compromise")}
        </motion.h2>

        <div className="grid grid-cols-3 gap-8">
          {PILLAR_KEYS.map((pillar, i) => (
            <motion.div key={pillar.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }} className="group border-t border-border pt-8 hover:border-accent transition-colors duration-500">
              <span className="text-xs text-accent tracking-widest">0{i + 1}</span>
              <h3 className="text-lg font-serif text-foreground mt-3 mb-3">{t(pillar.title)}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{t(pillar.text)}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section data-theme="dark" className="px-8 py-40 bg-foreground text-center">
        <motion.p initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 1 }} className="max-w-2xl mx-auto text-3xl md:text-4xl font-serif italic text-white leading-relaxed">
          &ldquo;{t("closing_quote")}&rdquo;
        </motion.p>
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4, duration: 0.6 }} className="mt-8 text-xs tracking-widest uppercase text-white/50">
          {t("atelier_signature")}
        </motion.p>
      </section>

      <section className="px-8 py-24 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <Link href="/" className="inline-block py-4 px-10 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity">
            {t("explore_collection")}
          </Link>
        </motion.div>
      </section>
    </div>
  );
}