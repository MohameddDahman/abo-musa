// components/Navbar.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingBag, Search, X, Menu } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { CartContext } from "@/context/CartContext";
import { LanguageContext } from "@/context/LanguageContext";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";

const MAX_SUGGESTIONS = 5;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchWrapperRef = useRef<HTMLDivElement>(null);

  const [scrolled, setScrolled] = useState(false);
  const [isOverDark, setIsOverDark] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [prevPathname, setPrevPathname] = useState(pathname);

  const languageContext = useContext(LanguageContext);
  if (!languageContext) {
    throw new Error("Navbar must be used within a LanguageProvider");
  }
  const { language, setLanguage, t } = languageContext;

  const NAV_LINKS = [
    { key: "nav_fragrances" as const, href: "/fragrances" },
    { key: "nav_jalabias" as const, href: "/jalabias" },
    { key: "nav_accessories" as const, href: "/accessories" },
    { key: "nav_heritage" as const, href: "/heritage" },
  ];

  const allProducts = useQuery(api.products.getProducts);

  // Reset mobile menu / search when the route changes — done during render,
  // not in an effect, per React's guidance on resetting state from prop changes.
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    if (query) setQuery("");
  }

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const navHeight = navRef.current?.offsetHeight ?? 80;

    function setupObserver() {
      const darkSections = document.querySelectorAll('[data-theme="dark"]');
      if (darkSections.length === 0) {
        setIsOverDark(false);
        return () => {};
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const anyDarkVisible = entries.some((entry) => entry.isIntersecting);
          if (anyDarkVisible) {
            setIsOverDark(true);
          } else {
            const stillOver = Array.from(darkSections).some((el) => {
              const rect = el.getBoundingClientRect();
              return rect.top <= navHeight && rect.bottom >= 0;
            });
            setIsOverDark(stillOver);
          }
        },
        {
          rootMargin: `0px 0px -${window.innerHeight - navHeight}px 0px`,
          threshold: 0,
        }
      );

      darkSections.forEach((section) => observer.observe(section));
      return () => observer.disconnect();
    }

    const timeout = setTimeout(setupObserver, 50);
    return () => clearTimeout(timeout);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus();
    }
  }, [searchOpen]);

  // Lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Close suggestions when clicking outside the search area
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(e.target as Node)
      ) {
        setQuery("");
      }
    }
    if (searchOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchOpen]);

  const trimmedQuery = query.trim().toLowerCase();
  const suggestions =
    trimmedQuery.length > 0
      ? allProducts
          ?.filter(
            (p) =>
              p.name.toLowerCase().includes(trimmedQuery) ||
              p.category.toLowerCase().includes(trimmedQuery)
          )
          .slice(0, MAX_SUGGESTIONS)
      : [];

  function goToSearchPage(term: string) {
    const trimmed = term.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    setSearchOpen(false);
    setQuery("");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    goToSearchPage(query);
  }

  function handleSuggestionClick(productId: string) {
    router.push(`/products/${productId}`);
    setSearchOpen(false);
    setQuery("");
  }

  const cartContext = useContext(CartContext);
  if (!cartContext) {
    throw new Error("Navbar must be used within a CartProvider");
  }
  const { totalItems } = cartContext;

  // Mobile menu forces solid text/background regardless of dark-section detection,
  // since the open menu always sits on top with its own background.
  const lightText = isOverDark && !mobileMenuOpen;

  return (
    <>
      <nav
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-50 flex items-center px-4 sm:px-6 md:px-8 py-3 transition-all duration-300 ${
          scrolled
            ? isOverDark
              ? "bg-black/40 backdrop-blur-md border-b border-white/10"
              : "bg-surface/80 backdrop-blur-md border-b border-border shadow-sm"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        {/* Left: Logo */}
        <div className="flex-1 flex items-center">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5 group">
            <div className="relative w-9 h-9 sm:w-11 sm:h-11 md:w-13 md:h-13 transition-transform duration-300 group-hover:scale-105 shrink-0">
              <Image
                src="/logo.png"
                alt="Abo Musa Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span
              className={`text-sm sm:text-lg md:text-xl font-serif tracking-[0.15em] sm:tracking-[0.2em] uppercase font-semibold transition-colors duration-300 whitespace-nowrap ${
                lightText ? "text-[#E6C687]" : "text-[#B88E39]"
              }`}
            >
              Abo Musa
            </span>
          </Link>
        </div>

        {/* Center: Nav links — desktop only */}
        {!searchOpen && (
          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`text-xs tracking-[0.2em] font-medium pb-1 border-b-2 transition-colors duration-300 ${
                      isActive
                        ? lightText
                          ? "text-white border-[#D4AF37]"
                          : "text-foreground border-[#D4AF37]"
                        : lightText
                        ? "text-white/60 border-transparent hover:text-white"
                        : "text-muted-foreground border-transparent hover:text-foreground"
                    }`}
                  >
                    {t(link.key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {/* Search bar — replaces center content when open */}
        {searchOpen && (
          <div
            ref={searchWrapperRef}
            className="fixed sm:relative top-0 sm:top-auto left-0 sm:left-auto right-0 sm:right-auto sm:flex-1 flex items-center justify-center sm:max-w-md sm:mx-auto bg-surface sm:bg-transparent px-4 sm:px-0 py-3 sm:py-0 border-b sm:border-none border-border z-50"
          >
            <form onSubmit={handleSearchSubmit} className="w-full flex items-center gap-3">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("nav_search_placeholder")}
                autoComplete="off"
                className={`w-full bg-transparent border-b py-1 text-sm focus:outline-none transition-colors ${
                  lightText
                    ? "border-white/30 text-white placeholder:text-white/50 focus:border-white"
                    : "border-border text-foreground placeholder:text-muted-foreground focus:border-foreground"
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery("");
                }}
                className="sm:hidden shrink-0"
                aria-label="Close search"
              >
                <X className="w-5 h-5 text-foreground" strokeWidth={1.5} />
              </button>
            </form>

            {/* Suggestions dropdown */}
            {trimmedQuery.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-0 sm:mt-2 bg-surface border border-border shadow-sm z-50 max-h-[60vh] sm:max-h-80 overflow-y-auto">
                {suggestions === undefined && (
                  <p className="px-4 py-3 text-xs text-muted-foreground">
                    {t("loading")}
                  </p>
                )}

                {suggestions && suggestions.length === 0 && (
                  <p className="px-4 py-3 text-xs text-muted-foreground">
                    {t("no_products_found")}
                  </p>
                )}

                {suggestions?.map((product) => (
                  <button
                    key={product._id}
                    onClick={() => handleSuggestionClick(product._id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-background transition-colors"
                  >
                    <div className="relative w-10 h-10 shrink-0 bg-background overflow-hidden">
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
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-foreground truncate">
                        {product.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                        {product.category}
                      </p>
                    </div>
                    <span className="text-xs text-accent shrink-0 whitespace-nowrap">
                      ${product.price.toFixed(2)}
                    </span>
                  </button>
                ))}

                {suggestions && suggestions.length > 0 && (
                  <button
                    onClick={() => goToSearchPage(query)}
                    className="w-full px-4 py-3 text-left text-xs tracking-widest uppercase text-accent border-t border-border hover:bg-background transition-colors"
                  >
                    {t("see_all_results")} &ldquo;{query}&rdquo;
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Right: Language + Search + Cart + Mobile menu toggle */}
        <div className="flex-1 flex justify-end items-center gap-4 sm:gap-5">
          <button
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
            className={`text-xs font-medium transition-colors ${
              lightText ? "text-white" : "text-foreground"
            }`}
            aria-label="Toggle language"
          >
            {language === "en" ? "AR" : "EN"}
          </button>

          <button
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={searchOpen ? "Close search" : "Open search"}
          >
            {!searchOpen && (
              <Search
                className={`w-5 h-5 transition-colors duration-300 ${
                  lightText ? "text-white" : "text-foreground"
                }`}
                strokeWidth={1.5}
              />
            )}
          </button>

          <Link href="/cart" aria-label="Cart" className="relative">
            <ShoppingBag
              className={`w-5 h-5 transition-colors duration-300 ${
                lightText ? "text-white" : "text-foreground"
              }`}
              strokeWidth={1.5}
            />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#D4AF37] text-black font-semibold text-[10px] w-4 h-4 rounded-full flex items-center justify-center leading-none">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </Link>

          {/* Hamburger — mobile only */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className={`w-5 h-5 ${lightText ? "text-white" : "text-foreground"}`} strokeWidth={1.5} />
            ) : (
              <Menu className={`w-5 h-5 ${lightText ? "text-white" : "text-foreground"}`} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-surface flex flex-col pt-24 px-8 md:hidden">
          <ul className="flex flex-col gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-2xl font-serif transition-colors ${
                      isActive ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {t(link.key)}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Language toggle inside mobile menu too */}
          <button
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
            className="mt-10 w-fit text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {language === "en" ? "العربية" : "English"}
          </button>
        </div>
      )}
    </>
  );
}