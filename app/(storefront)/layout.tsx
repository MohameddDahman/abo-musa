// app/(storefront)/layout.tsx
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";

export default function StorefrontLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <CartProvider>
      <Navbar />
      <main className="pt-20">{children}</main>
    </CartProvider>
  );
}