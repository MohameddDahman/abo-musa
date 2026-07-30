"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ImageBreakProps {
  image: string;
  quote?: string;
}

export default function ImageBreak({
  image,
  quote = "Luxury is not created in a season.\nIt is inherited across generations.",
}: ImageBreakProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      tl.fromTo(
        imageRef.current,
        {
          scale: 1.3,
          yPercent: -10,
        },
        {
          scale: 1,
          yPercent: 10,
          ease: "none",
        }
      );

      tl.fromTo(
        overlayRef.current,
        {
          opacity: 0.75,
        },
        {
          opacity: 0.45,
          ease: "none",
        },
        0
      );

      gsap.fromTo(
        quoteRef.current,
        {
          opacity: 0,
          y: 80,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1.4,
          ease: "power4.out",
          scrollTrigger: {
            trigger: quoteRef.current,
            start: "top 75%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen overflow-hidden bg-black"
    >
      <div
        ref={imageRef}
        className="absolute inset-0 will-change-transform"
      >
        <Image
          src={image}
          alt="Maison Elite"
          fill
          priority={false}
          className="object-cover"
        />
      </div>

      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/60"
      />

      <div
        ref={quoteRef}
        className="
          relative
          z-10
          h-full
          flex
          items-center
          justify-center
          px-8
        "
      >
        <div className="max-w-5xl text-center">

          <span className="uppercase tracking-[0.45em] text-xs text-white/60">
            MAISON ELITE
          </span>

          <h2
            className="
              mt-10
              whitespace-pre-line
              font-serif
              text-white
              font-light
              leading-[1.05]
              text-5xl
              md:text-7xl
              lg:text-[6rem]
            "
          >
            {quote}
          </h2>

        </div>
      </div>

      <div className="absolute bottom-0 left-0 h-40 w-full bg-gradient-to-t from-[#F7F5F2] to-transparent" />
    </section>
  );
}