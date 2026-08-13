// app/cart/page.tsx
"use client";

import { useContext } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { CartContext } from "@/context/CartContext";
import { LanguageContext } from "@/context/LanguageContext";
import Image from "next/image";
import Link from "next/link";

export default function CartPage() {
  const languageContext = useContext(LanguageContext);
  if (!languageContext) throw new Error("Must be used within a LanguageProvider");
  const { t } = languageContext;

  const cartContext = useContext(CartContext);
  if (!cartContext) throw new Error("Must be used within a CartProvider");
  const { cart, removeItem, updateQuantity, totalPrice, giftWrap, setGiftWrap, GIFT_WRAP_PRICE, addItem } = cartContext;

  const allProducts = useQuery(api.products.getProducts);

  const finalTotal = totalPrice + (giftWrap ? GIFT_WRAP_PRICE : 0);

  const cartProductIds = new Set(cart.map((i) => i.productId));
  const pairings = allProducts?.filter((p) => !cartProductIds.has(p._id)).slice(0, 3);

  // Look up the live available stock for a given cart line (respecting size, if any)
  function getAvailableStock(productId: string, size?: string): number | undefined {
    const product = allProducts?.find((p) => p._id === productId);
    if (!product) return undefined;
    if (size && product.sizes) {
      return product.sizes.find((s) => s.size === size)?.stock ?? 0;
    }
    return product.stock;
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 sm:px-8">
        <h1 className="text-3xl sm:text-4xl font-serif text-foreground mb-4">{t("shopping_bag")}</h1>
        <p className="text-sm text-muted-foreground mb-8">{t("bag_empty")}</p>
        <Link href="/" className="inline-block py-3 px-8 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity">
          {t("continue_shopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 sm:px-8 py-10 sm:py-16">
      <div className="mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl font-serif text-foreground mb-2">{t("shopping_bag")}</h1>
        <p className="text-sm text-accent">{t("bag_review")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 lg:gap-16 items-start">
        <div className="min-w-0">
          <div className="border-t border-border">
            {cart.map((item) => {
              const availableStock = getAvailableStock(item.productId, item.size);
              const atMax = availableStock !== undefined && item.quantity >= availableStock;

              return (
                <div key={`${item.productId}-${item.size ?? "default"}`} className="flex gap-4 sm:gap-6 py-5 sm:py-6 border-b border-border">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-surface overflow-hidden shrink-0 relative">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">No image</div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col sm:flex-row sm:justify-between gap-2 sm:gap-0 min-w-0">
                    <div className="min-w-0">
                      <h3 className="font-serif text-sm sm:text-base text-foreground mb-1 truncate">{item.name}</h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        {item.size ? `${t("size_label")} ${item.size}` : t("one_size")}
                      </p>
                      <div className="flex items-center gap-3 sm:gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                            className="w-6 h-6 flex items-center justify-center border border-border text-foreground hover:border-foreground transition-colors"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-5 text-center text-foreground">{item.quantity}</span>
                          <button
                            onClick={() => {
                              if (atMax) return;
                              updateQuantity(item.productId, item.size, item.quantity + 1);
                            }}
                            disabled={atMax}
                            className="w-6 h-6 flex items-center justify-center border border-border text-foreground hover:border-foreground transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-border"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button onClick={() => removeItem(item.productId, item.size)} className="uppercase tracking-wide hover:text-foreground shrink-0">
                          × {t("remove")}
                        </button>
                      </div>
                      {atMax && (
                        <p className="text-[11px] text-red-500 mt-2">
                          {availableStock === 0
                            ? t("out_of_stock")
                            : `${availableStock} ${t("in_stock").toLowerCase()}`}
                        </p>
                      )}
                    </div>

                    <p className="text-sm text-foreground whitespace-nowrap shrink-0 sm:pl-4">
                      {(item.price * item.quantity).toFixed(2)} L.E
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4 border border-border px-4 sm:px-6 py-4 mt-6 sm:mt-8">
            <div className="min-w-0">
              <p className="text-sm text-foreground mb-1">{t("luxury_gift_wrapping")}</p>
              <p className="text-xs text-muted-foreground">
                {t("gift_wrap_desc")} (+{GIFT_WRAP_PRICE.toFixed(2)} L.E)
              </p>
            </div>
            <button onClick={() => setGiftWrap(!giftWrap)} className={`w-11 h-6 rounded-full relative overflow-hidden transition-colors shrink-0 ${giftWrap ? "bg-accent" : "bg-border"}`} aria-label="Toggle gift wrapping">
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${giftWrap ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>
        </div>

        <div className="border border-border p-5 sm:p-6 lg:sticky lg:top-8 min-w-0">
          <h2 className="text-sm tracking-widest uppercase text-foreground mb-5">{t("summary")}</h2>

          <div className="flex justify-between text-sm mb-3">
            <span className="text-muted-foreground">{t("subtotal")}</span>
            <span className="text-foreground">{totalPrice.toFixed(2)} L.E</span>
          </div>
          {giftWrap && (
            <div className="flex justify-between text-sm mb-5">
              <span className="text-muted-foreground">{t("gift_wrapping")}</span>
              <span className="text-foreground">{GIFT_WRAP_PRICE.toFixed(2)} L.E</span>
            </div>
          )}

          <div className="flex justify-between items-baseline border-t border-border pt-4 mb-6">
            <span className="text-sm text-foreground">{t("total")}</span>
            <span className="text-xl sm:text-2xl font-serif text-foreground">{finalTotal.toFixed(2)} L.E</span>
          </div>
          <Link href="/checkout" className="w-full py-3 bg-foreground text-surface text-[11px] tracking-wide uppercase hover:opacity-90 transition-opacity mb-3 whitespace-normal leading-snug block text-center">
            {t("proceed_to_checkout")}
          </Link>

          <p className="text-[11px] text-muted-foreground text-center">{t("encrypted_payment")}</p>
        </div>
      </div>

      {pairings && pairings.length > 0 && (
        <div className="border-t border-border pt-10 sm:pt-16 mt-12 sm:mt-20">
          <h2 className="text-center italic font-serif text-lg sm:text-xl text-foreground mb-8 sm:mb-10">{t("perfect_pairings")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {pairings.map((item) => {
              const itemHasSizes = item.sizes && item.sizes.length > 0;
              function handlePairingAdd() {
                if (itemHasSizes) return;
                addItem({ productId: item._id, name: item.name, price: item.price, image: item.image });
              }
              return (
                <div key={item._id} className="group flex flex-col">
                  <Link href={`/products/${item._id}`}>
                    <div className="relative w-full aspect-square bg-surface overflow-hidden mb-3">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No image</div>
                      )}
                    </div>
                    <p className="text-[10px] tracking-widest text-accent uppercase mb-1">{item.category}</p>
                    <h3 className="font-serif text-sm text-foreground mb-1 truncate">{item.name}</h3>
                  </Link>
                  <p className="text-xs text-muted-foreground mb-3">{item.price.toFixed(2)} L.E</p>
                  {itemHasSizes ? (
                    <Link href={`/products/${item._id}`} className="text-[11px] tracking-widest uppercase text-foreground border-b border-foreground pb-0.5 hover:text-accent hover:border-accent transition-colors self-start mt-auto">
                      {t("select_size")}
                    </Link>
                  ) : (
                    <button onClick={handlePairingAdd} className="text-[11px] tracking-widest uppercase text-foreground border-b border-foreground pb-0.5 hover:text-accent hover:border-accent transition-colors self-start mt-auto">
                      {t("add_to_bag")}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}