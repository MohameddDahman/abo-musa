// components/CustomCursor.tsx
"use client";

import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    if (!dot) return;

    function handleMove(e: MouseEvent) {
      dot!.style.left = `${e.clientX}px`;
      dot!.style.top = `${e.clientY}px`;
    }

    function handleOver(e: MouseEvent) {
      const target = (e.target as HTMLElement).closest("[data-cursor-hover]");
      if (target) {
        dot!.style.transform = "translate(-50%, -50%) scale(3)";
        dot!.style.borderColor = "rgba(255,255,255,0.9)";
        dot!.style.backgroundColor = "transparent";
      }
    }

    function handleOut(e: MouseEvent) {
      const target = (e.target as HTMLElement).closest("[data-cursor-hover]");
      if (target) {
        dot!.style.transform = "translate(-50%, -50%) scale(1)";
        dot!.style.borderColor = "transparent";
        dot!.style.backgroundColor = "white";
      }
    }

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseover", handleOver);
    document.addEventListener("mouseout", handleOut);

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseover", handleOver);
      document.removeEventListener("mouseout", handleOut);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      className="fixed top-0 left-0 w-3 h-3 bg-white border-2 border-transparent rounded-full pointer-events-none z-[100] hidden md:block transition-all duration-150 ease-out"
      style={{ transform: "translate(-50%, -50%)" }}
    />
  );
}