// app/admin/layout.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag, Truck, ArrowLeft, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import AdminGuard from "@/components/AdminGuard";

const ADMIN_LINKS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Shipping", href: "/admin/shipping", icon: Truck },
];

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();

  return <AdminLayoutContent key={pathname} pathname={pathname}>{children}</AdminLayoutContent>;
}

function AdminLayoutContent({
  children,
  pathname,
}: {
  children: React.ReactNode;
  pathname: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const sidebarContent = (
    <>
      <div className="px-6 py-8 border-b border-border">
        <p className="text-lg font-serif text-foreground">Abo Musa</p>
        <p className="text-[10px] tracking-widest uppercase text-muted-foreground mt-1">
          Admin Panel
        </p>
      </div>

      <nav className="flex-1 flex flex-col gap-1 px-3 py-6">
        {ADMIN_LINKS.map((link) => {
          const isActive =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-background text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-background"
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.5} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-6 border-t border-border">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Back to Storefront
        </Link>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-surface border-b border-border">
        <p className="text-base font-serif text-foreground">Maison Elite Admin</p>
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? (
            <X className="w-5 h-5 text-foreground" strokeWidth={1.5} />
          ) : (
            <Menu className="w-5 h-5 text-foreground" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 border-r border-border bg-surface flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 flex flex-col bg-surface pt-16">
          {sidebarContent}
        </div>
      )}

      {/* Content */}
      <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 lg:py-10 pt-20 lg:pt-10 min-w-0">
        <AdminGuard>{children}</AdminGuard>
      </main>
    </div>
  );
}