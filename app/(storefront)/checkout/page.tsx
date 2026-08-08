// app/checkout/page.tsx
"use client";

import { useContext, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { CartContext } from "@/context/CartContext";
import { LanguageContext } from "@/context/LanguageContext";
import Image from "next/image";
import Link from "next/link";

const GOVERNORATES = [
  "Cairo", "Giza", "Alexandria", "Qalyubia", "Sharqia", "Dakahlia", "Beheira",
  "Kafr El Sheikh", "Gharbia", "Monufia", "Damietta", "Port Said", "Ismailia",
  "Suez", "North Sinai", "South Sinai", "Faiyum", "Beni Suef", "Minya",
  "Asyut", "Sohag", "Qena", "Luxor", "Aswan", "Red Sea", "New Valley", "Matrouh",
];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function CheckoutPage() {
  const languageContext = useContext(LanguageContext);
  if (!languageContext) throw new Error("Must be used within a LanguageProvider");
  const { t } = languageContext;

  const cartContext = useContext(CartContext);
  if (!cartContext) throw new Error("Must be used within a CartProvider");
  const { cart, totalPrice, clearCart, giftWrap, GIFT_WRAP_PRICE } = cartContext;

  const createOrder = useMutation(api.orders.createOrder);

  const [form, setForm] = useState({ fullName: "", phone: "", governorate: "", city: "", postalCode: "", street: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [govOpen, setGovOpen] = useState(false);

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function handleGovernorateSelect(value: string) {
    setForm((prev) => ({ ...prev, governorate: value }));
    setErrors((prev) => ({ ...prev, governorate: "" }));
    setGovOpen(false);
  }

  const SHIPPING_FEE: number = 0;
  const total = totalPrice + SHIPPING_FEE + (giftWrap ? GIFT_WRAP_PRICE : 0);

  function validate() {
    const newErrors: Record<string, string> = {};
    if (!form.fullName.trim()) newErrors.fullName = t("field_required");
    if (!form.phone.trim()) newErrors.phone = t("field_required");
    if (!form.governorate) newErrors.governorate = t("field_required");
    if (!form.city.trim()) newErrors.city = t("field_required");
    if (!form.street.trim()) newErrors.street = t("field_required");
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const id = await createOrder({
        customerName: form.fullName,
        phone: form.phone,
        governorate: form.governorate,
        city: form.city.trim(),
        street: form.street,
        postalCode: form.postalCode || undefined,
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
        })),
        total,
        giftWrap,
      });
      setOrderId(id);
      clearCart();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong placing your order.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (orderId) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 sm:px-8">
        <p className="text-xs tracking-widest uppercase text-accent mb-4">{t("order_confirmed")}</p>
        <h1 className="text-2xl sm:text-3xl font-serif text-foreground mb-4">{t("thank_you_order")}</h1>
        <p className="text-sm text-muted-foreground mb-2">{t("order_reference")}</p>
        <p className="text-sm text-foreground font-medium mb-8 tracking-wide">#{orderId.slice(-8).toUpperCase()}</p>
        <p className="text-sm text-muted-foreground max-w-md mb-8">{t("order_confirmed_note")}</p>
        <Link href="/" className="inline-block py-3 px-8 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity">
          {t("continue_shopping")}
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 sm:px-8">
        <h1 className="text-2xl sm:text-3xl font-serif text-foreground mb-4">{t("bag_empty")}</h1>
        <p className="text-sm text-muted-foreground mb-8">{t("bag_empty_checkout")}</p>
        <Link href="/" className="inline-block py-3 px-8 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity">
          {t("continue_shopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 sm:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-7">
          <section className="mb-12 sm:mb-16">
            <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-foreground flex items-center justify-center text-xs sm:text-sm text-foreground shrink-0">1</span>
              <h2 className="text-xl sm:text-2xl font-serif text-foreground">{t("shipping_information")}</h2>
            </div>

            <div className="space-y-6 sm:space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 sm:gap-y-8">
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">{t("full_name")}</label>
                  <input type="text" value={form.fullName} onChange={(e) => handleChange("fullName", e.target.value)} placeholder="e.g. Omar Mansour" className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${errors.fullName ? "border-red-400" : "border-border focus:border-foreground"}`} />
                  {errors.fullName && <p className="text-[11px] text-red-500 mt-1">{errors.fullName}</p>}
                </div>
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">{t("phone_number")}</label>
                  <div className={`flex items-end border-b transition-colors ${errors.phone ? "border-red-400" : "border-border focus-within:border-foreground"}`}>
                    <span className="py-3 pr-2 text-sm text-muted-foreground">+20</span>
                    <input type="tel" value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="123 456 7890" className="w-full py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none" />
                  </div>
                  {errors.phone && <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 sm:gap-y-8">
                {/* Governorate — custom dropdown */}
                <div className="relative">
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">{t("governorate")}</label>
                  <button
                    type="button"
                    onClick={() => setGovOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between border-b py-3 text-sm text-left transition-colors ${errors.governorate ? "border-red-400" : "border-border"} ${form.governorate ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {form.governorate || t("select_governorate")}
                    <ChevronIcon open={govOpen} />
                  </button>
                  {errors.governorate && <p className="text-[11px] text-red-500 mt-1">{errors.governorate}</p>}

                  {govOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setGovOpen(false)} />
                      <div className="absolute top-full left-0 right-0 mt-2 max-h-64 overflow-y-auto bg-surface border border-border shadow-sm z-50">
                        {GOVERNORATES.map((gov) => (
                          <button
                            key={gov}
                            type="button"
                            onClick={() => handleGovernorateSelect(gov)}
                            className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${form.governorate === gov ? "text-foreground font-medium bg-background" : "text-muted-foreground hover:text-foreground hover:bg-background"}`}
                          >
                            {gov}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* City — plain text input */}
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">{t("city")}</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                    placeholder="e.g. Nasr City"
                    className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${errors.city ? "border-red-400" : "border-border focus:border-foreground"}`}
                  />
                  {errors.city && <p className="text-[11px] text-red-500 mt-1">{errors.city}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 sm:gap-y-8">
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                    {t("postal_code")} <span className="normal-case text-[10px] opacity-60">({t("optional")})</span>
                  </label>
                  <input type="text" value={form.postalCode} onChange={(e) => handleChange("postalCode", e.target.value)} placeholder="11728" className="w-full border-b border-border py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors" />
                </div>
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">{t("street_apartment")}</label>
                  <input type="text" value={form.street} onChange={(e) => handleChange("street", e.target.value)} placeholder="Street name, Building number, Floor" className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${errors.street ? "border-red-400" : "border-border focus:border-foreground"}`} />
                  {errors.street && <p className="text-[11px] text-red-500 mt-1">{errors.street}</p>}
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-surface border border-border">
                <span className="text-accent text-sm mt-0.5">ⓘ</span>
                <p className="text-xs text-muted-foreground italic leading-relaxed">{t("delivery_note")}</p>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-foreground flex items-center justify-center text-xs sm:text-sm text-foreground shrink-0">2</span>
              <h2 className="text-xl sm:text-2xl font-serif text-foreground">{t("payment_method")}</h2>
            </div>
            <label className="flex items-center justify-between p-4 sm:p-6 border border-foreground cursor-pointer">
              <div className="flex items-center gap-4">
                <input type="radio" name="payment" defaultChecked className="w-4 h-4 accent-accent" />
                <span className="text-sm text-foreground">{t("cash_on_delivery")}</span>
              </div>
            </label>
          </section>
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-8 bg-surface border border-border p-5 sm:p-8">
            <h3 className="text-base sm:text-lg font-serif text-foreground mb-5 sm:mb-6 border-b border-border pb-4">{t("order_summary")}</h3>

            <div className="space-y-5 sm:space-y-6 mb-6 sm:mb-8">
              {cart.map((item) => (
                <div key={`${item.productId}-${item.size ?? "default"}`} className="flex gap-4 items-start">
                  <div className="w-16 h-20 sm:w-20 sm:h-24 shrink-0 relative bg-background">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">No image</div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between min-h-20 sm:min-h-24 min-w-0">
                    <div>
                      <h4 className="font-serif text-sm text-foreground mb-1 truncate">{item.name}</h4>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wide">
                        {item.size ? `${t("size_label")} ${item.size}` : t("one_size")}
                      </p>
                    </div>
                    <div className="flex justify-between items-end">
                      <span className="text-[11px] uppercase text-muted-foreground">{t("qty")}: {item.quantity}</span>
                      <span className="text-sm text-foreground whitespace-nowrap">{(item.price * item.quantity).toFixed(2)} L.E</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-border pt-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("subtotal")}</span>
                <span className="text-foreground">{totalPrice.toFixed(2)} L.E</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("shipping")}</span>
                <span className="text-accent">{SHIPPING_FEE === 0 ? t("complimentary") : `${SHIPPING_FEE.toFixed(2)} L.E`}</span>
              </div>
              {giftWrap && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("gift_wrapping")}</span>
                  <span className="text-foreground">{GIFT_WRAP_PRICE.toFixed(2)} L.E</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-4 mt-2 border-t border-foreground">
                <span className="text-[11px] tracking-widest uppercase text-foreground">{t("total_amount")}</span>
                <span className="text-lg sm:text-xl font-serif text-foreground">{total.toFixed(2)} L.E</span>
              </div>
            </div>

            {submitError && <p className="text-xs text-red-500 mt-4 text-center">{submitError}</p>}

            <button onClick={handleSubmit} disabled={isSubmitting} className="w-full mt-8 sm:mt-10 py-4 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
              {isSubmitting ? t("placing_order") : t("complete_purchase")}
            </button>

            <p className="mt-4 text-[11px] text-muted-foreground text-center">{t("pay_cash_delivery")}</p>

            <div className="mt-8 flex justify-between px-2 gap-2">
              <div className="text-center"><p className="text-[9px] sm:text-[10px] uppercase tracking-widest leading-tight text-muted-foreground">{t("authenticity_guaranteed")}</p></div>
              <div className="text-center"><p className="text-[9px] sm:text-[10px] uppercase tracking-widest leading-tight text-muted-foreground">{t("artisanal_packaging")}</p></div>
              <div className="text-center"><p className="text-[9px] sm:text-[10px] uppercase tracking-widest leading-tight text-muted-foreground">{t("elite_support")}</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}