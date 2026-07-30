// app/checkout/page.tsx
"use client";

import { useContext, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { CartContext } from "@/context/CartContext";
import Image from "next/image";
import Link from "next/link";

const GOVERNORATES_CITIES: Record<string, string[]> = {
  Cairo: [
    "Nasr City",
    "Maadi",
    "Heliopolis",
    "New Cairo",
    "Zamalek",
    "Shubra",
    "Downtown Cairo",
  ],
  Giza: [
    "6th of October",
    "Sheikh Zayed",
    "Dokki",
    "Mohandessin",
    "Haram",
    "Faisal",
  ],
  Alexandria: ["Montaza", "Sidi Gaber", "Smouha", "Miami", "Agami", "Sporting"],
  Qalyubia: ["Banha", "Shubra El Kheima", "Qaha", "Qalyub"],
  Sharqia: ["Zagazig", "10th of Ramadan", "Belbeis", "Abu Kabir"],
  Dakahlia: ["Mansoura", "Talkha", "Mit Ghamr", "Aga"],
  Beheira: ["Damanhur", "Kafr El Dawwar", "Rashid", "Edku"],
  "Kafr El Sheikh": ["Kafr El Sheikh City", "Desouk", "Baltim", "Fuwah"],
  Gharbia: ["Tanta", "El Mahalla El Kubra", "Kafr El Zayat", "Zefta"],
  Monufia: ["Shibin El Kom", "Sadat City", "Menouf", "Ashmoun"],
  Damietta: ["Damietta City", "New Damietta", "Ras El Bar", "Faraskur"],
  "Port Said": ["Port Said City", "Port Fouad"],
  Ismailia: ["Ismailia City", "Fayed", "Qantara"],
  Suez: ["Suez City", "Ain Sokhna"],
  "North Sinai": ["Arish", "Bir al-Abed", "Sheikh Zuweid"],
  "South Sinai": ["Sharm El Sheikh", "Dahab", "Nuweiba", "Saint Catherine"],
  Faiyum: ["Faiyum City", "Ibshway", "Sinnuris"],
  "Beni Suef": ["Beni Suef City", "Nasser", "Al Wasta"],
  Minya: ["Minya City", "Mallawi", "Beni Mazar"],
  Asyut: ["Asyut City", "Dairut", "Manfalut"],
  Sohag: ["Sohag City", "Akhmim", "Girga"],
  Qena: ["Qena City", "Naqada", "Qus"],
  Luxor: ["Luxor City", "Armant", "Esna"],
  Aswan: ["Aswan City", "Kom Ombo", "Edfu"],
  "Red Sea": ["Hurghada", "El Gouna", "Safaga", "Marsa Alam", "Ras Ghareb"],
  "New Valley": ["Kharga", "Dakhla", "Farafra"],
  Matrouh: ["Marsa Matrouh", "El Alamein", "Siwa"],
};

const GOVERNORATES = Object.keys(GOVERNORATES_CITIES);

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function CheckoutPage() {
  const cartContext = useContext(CartContext);
  if (!cartContext) {
    throw new Error("CheckoutPage must be used within a CartProvider");
  }
  const { cart, totalPrice, clearCart, giftWrap, GIFT_WRAP_PRICE } =
    cartContext;

  const createOrder = useMutation(api.orders.createOrder);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    governorate: "",
    city: "",
    postalCode: "",
    street: "",
  });
  const shippingFee = useQuery(
    api.shipping.getShippingFee,
    form.governorate ? { governorate: form.governorate } : "skip",
  );

  const SHIPPING_FEE = shippingFee ?? 0;
  const total = totalPrice + SHIPPING_FEE + (giftWrap ? GIFT_WRAP_PRICE : 0);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [govOpen, setGovOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function handleGovernorateSelect(value: string) {
    setForm((prev) => ({ ...prev, governorate: value, city: "" }));
    setErrors((prev) => ({ ...prev, governorate: "", city: "" }));
    setGovOpen(false);
  }

  function handleCitySelect(value: string) {
    handleChange("city", value);
    setCityOpen(false);
  }

  function validate() {
    const newErrors: Record<string, string> = {};
    if (!form.fullName.trim()) newErrors.fullName = "Required";
    if (!form.phone.trim()) newErrors.phone = "Required";
    if (!form.governorate) newErrors.governorate = "Required";
    if (!form.city) newErrors.city = "Required";
    if (!form.street.trim()) newErrors.street = "Required";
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
        city: form.city,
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
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong placing your order.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Order confirmed
  if (orderId) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 sm:px-8">
        <p className="text-xs tracking-widest uppercase text-accent mb-4">
          Order Confirmed
        </p>
        <h1 className="text-2xl sm:text-3xl font-serif text-foreground mb-4">
          Thank you for your order
        </h1>
        <p className="text-sm text-muted-foreground mb-2">
          Your order reference is
        </p>
        <p className="text-sm text-foreground font-medium mb-8 tracking-wide">
          #{orderId.slice(-8).toUpperCase()}
        </p>
        <p className="text-sm text-muted-foreground max-w-md mb-8">
          We&apos;ll contact you shortly to confirm delivery details. Payment is
          due in cash upon arrival.
        </p>
        <Link
          href="/"
          className="inline-block py-3 px-8 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  // Empty cart
  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 sm:px-8">
        <h1 className="text-2xl sm:text-3xl font-serif text-foreground mb-4">
          Your bag is empty
        </h1>
        <p className="text-sm text-muted-foreground mb-8">
          Add something to your bag before checking out.
        </p>
        <Link
          href="/"
          className="inline-block py-3 px-8 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 sm:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7">
          {/* Shipping Information */}
          <section className="mb-12 sm:mb-16">
            <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-foreground flex items-center justify-center text-xs sm:text-sm text-foreground shrink-0">
                1
              </span>
              <h2 className="text-xl sm:text-2xl font-serif text-foreground">
                Shipping Information
              </h2>
            </div>

            <div className="space-y-6 sm:space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 sm:gap-y-8">
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => handleChange("fullName", e.target.value)}
                    placeholder="e.g. Omar Mansour"
                    className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
                      errors.fullName
                        ? "border-red-400"
                        : "border-border focus:border-foreground"
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.fullName}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                    Phone Number
                  </label>
                  <div
                    className={`flex items-end border-b transition-colors ${
                      errors.phone
                        ? "border-red-400"
                        : "border-border focus-within:border-foreground"
                    }`}
                  >
                    <span className="py-3 pr-2 text-sm text-muted-foreground">
                      +20
                    </span>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      placeholder="123 456 7890"
                      className="w-full py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 sm:gap-y-8">
                {/* Governorate — custom dropdown */}
                <div className="relative">
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                    Governorate
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setGovOpen((prev) => !prev);
                      setCityOpen(false);
                    }}
                    className={`w-full flex items-center justify-between border-b py-3 text-sm text-left transition-colors ${
                      errors.governorate ? "border-red-400" : "border-border"
                    } ${form.governorate ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {form.governorate || "Select governorate"}
                    <ChevronIcon open={govOpen} />
                  </button>
                  {errors.governorate && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.governorate}
                    </p>
                  )}

                  {govOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setGovOpen(false)}
                      />
                      <div className="absolute top-full left-0 right-0 mt-2 max-h-64 overflow-y-auto bg-surface border border-border shadow-sm z-50">
                        {GOVERNORATES.map((gov) => (
                          <button
                            key={gov}
                            type="button"
                            onClick={() => handleGovernorateSelect(gov)}
                            className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                              form.governorate === gov
                                ? "text-foreground font-medium bg-background"
                                : "text-muted-foreground hover:text-foreground hover:bg-background"
                            }`}
                          >
                            {gov}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* City — custom dropdown, dependent on governorate */}
                <div className="relative">
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                    City
                  </label>
                  <button
                    type="button"
                    disabled={!form.governorate}
                    onClick={() => {
                      setCityOpen((prev) => !prev);
                      setGovOpen(false);
                    }}
                    className={`w-full flex items-center justify-between border-b py-3 text-sm text-left transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                      errors.city ? "border-red-400" : "border-border"
                    } ${form.city ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {form.city ||
                      (form.governorate
                        ? "Select city"
                        : "Select governorate first")}
                    <ChevronIcon open={cityOpen} />
                  </button>
                  {errors.city && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.city}
                    </p>
                  )}

                  {cityOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setCityOpen(false)}
                      />
                      <div className="absolute top-full left-0 right-0 mt-2 max-h-64 overflow-y-auto bg-surface border border-border shadow-sm z-50">
                        {(GOVERNORATES_CITIES[form.governorate] ?? []).map(
                          (city) => (
                            <button
                              key={city}
                              type="button"
                              onClick={() => handleCitySelect(city)}
                              className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                                form.city === city
                                  ? "text-foreground font-medium bg-background"
                                  : "text-muted-foreground hover:text-foreground hover:bg-background"
                              }`}
                            >
                              {city}
                            </button>
                          ),
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 sm:gap-y-8">
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                    Postal Code{" "}
                    <span className="normal-case text-[10px] opacity-60">
                      (Optional)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => handleChange("postalCode", e.target.value)}
                    placeholder="11728"
                    className="w-full border-b border-border py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                    Street &amp; Apartment
                  </label>
                  <input
                    type="text"
                    value={form.street}
                    onChange={(e) => handleChange("street", e.target.value)}
                    placeholder="Street name, Building number, Floor"
                    className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
                      errors.street
                        ? "border-red-400"
                        : "border-border focus:border-foreground"
                    }`}
                  />
                  {errors.street && (
                    <p className="text-[11px] text-red-500 mt-1">
                      {errors.street}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-surface border border-border">
                <span className="text-accent text-sm mt-0.5">ⓘ</span>
                <p className="text-xs text-muted-foreground italic leading-relaxed">
                  Premium delivery available across all governorates. Standard
                  arrival 2–4 business days.
                </p>
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section>
            <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-foreground flex items-center justify-center text-xs sm:text-sm text-foreground shrink-0">
                2
              </span>
              <h2 className="text-xl sm:text-2xl font-serif text-foreground">
                Payment Method
              </h2>
            </div>

            <label className="flex items-center justify-between p-4 sm:p-6 border border-foreground cursor-pointer">
              <div className="flex items-center gap-4">
                <input
                  type="radio"
                  name="payment"
                  defaultChecked
                  className="w-4 h-4 accent-accent"
                />
                <span className="text-sm text-foreground">
                  Cash on Delivery
                </span>
              </div>
            </label>
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-8 bg-surface border border-border p-5 sm:p-8">
            <h3 className="text-base sm:text-lg font-serif text-foreground mb-5 sm:mb-6 border-b border-border pb-4">
              Order Summary
            </h3>

            <div className="space-y-5 sm:space-y-6 mb-6 sm:mb-8">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size ?? "default"}`}
                  className="flex gap-4 items-start"
                >
                  <div className="w-16 h-20 sm:w-20 sm:h-24 shrink-0 relative bg-background">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between min-h-20 sm:min-h-24 min-w-0">
                    <div>
                      <h4 className="font-serif text-sm text-foreground mb-1 truncate">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wide">
                        {item.size ? `Size ${item.size}` : "One size"}
                      </p>
                    </div>
                    <div className="flex justify-between items-end">
                      <span className="text-[11px] uppercase text-muted-foreground">
                        Qty: {item.quantity}
                      </span>
                      <span className="text-sm text-foreground whitespace-nowrap">
                        {(item.price * item.quantity).toFixed(2)} LE
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-border pt-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">
                  {totalPrice.toFixed(2)} LE
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-accent">
                  {!form.governorate
                    ? "Select governorate"
                    : SHIPPING_FEE === 0
                      ? "Complimentary"
                      : `${SHIPPING_FEE.toFixed(2)} LE`}
                </span>
              </div>
              {giftWrap && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Gift Wrapping</span>
                  <span className="text-foreground">
                    {GIFT_WRAP_PRICE.toFixed(2)} LE
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center pt-4 mt-2 border-t border-foreground">
                <span className="text-[11px] tracking-widest uppercase text-foreground">
                  Total Amount
                </span>
                <span className="text-lg sm:text-xl font-serif text-foreground">
                  {total.toFixed(2)} LE
                </span>
              </div>
            </div>

            {submitError && (
              <p className="text-xs text-red-500 mt-4 text-center">
                {submitError}
              </p>
            )}

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full mt-8 sm:mt-10 py-4 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Placing Order..." : "Complete Purchase"}
            </button>

            <p className="mt-4 text-[11px] text-muted-foreground text-center">
              Pay in cash upon delivery
            </p>

            {/* Trust badges */}
            <div className="mt-8 flex justify-between px-2 gap-2">
              <div className="text-center">
                <p className="text-[9px] sm:text-[10px] uppercase tracking-widest leading-tight text-muted-foreground">
                  Authenticity
                  <br />
                  Guaranteed
                </p>
              </div>
              <div className="text-center">
                <p className="text-[9px] sm:text-[10px] uppercase tracking-widest leading-tight text-muted-foreground">
                  Artisanal
                  <br />
                  Packaging
                </p>
              </div>
              <div className="text-center">
                <p className="text-[9px] sm:text-[10px] uppercase tracking-widest leading-tight text-muted-foreground">
                  Elite
                  <br />
                  Support
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}