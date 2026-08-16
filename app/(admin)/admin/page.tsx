// app/admin/page.tsx
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { Package, ShoppingBag, DollarSign, AlertTriangle } from "lucide-react";

export default function AdminDashboardPage() {
  const products = useQuery(api.products.getProducts);
  const orders = useQuery(api.orders.getOrders);

  const totalProducts = products?.length ?? 0;
  const totalOrders = orders?.length ?? 0;
  const pendingOrders = orders?.filter((o) => o.status === "pending").length ?? 0;
  const totalRevenue = orders?.reduce((sum, o) => sum + o.total, 0) ?? 0;

  const lowStockProducts = products?.filter((p) => {
    if (p.sizes && p.sizes.length > 0) {
      return p.sizes.some((s) => s.stock <= 2);
    }
    return p.stock <= 2;
  });

  const recentOrders = orders?.slice(0, 5);

  return (
    <div>
      <div className="mb-8 sm:mb-10">
        <h1 className="text-xl sm:text-2xl font-serif text-foreground mb-1">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your store&apos;s products and orders.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10 sm:mb-12">
        <div className="border border-border bg-surface p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] sm:text-xs tracking-widest uppercase text-muted-foreground">
              Products
            </p>
            <Package className="w-4 h-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="text-2xl sm:text-3xl font-serif text-foreground">
            {products === undefined ? "—" : totalProducts}
          </p>
        </div>

        <div className="border border-border bg-surface p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] sm:text-xs tracking-widest uppercase text-muted-foreground">
              Total Orders
            </p>
            <ShoppingBag className="w-4 h-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="text-2xl sm:text-3xl font-serif text-foreground">
            {orders === undefined ? "—" : totalOrders}
          </p>
        </div>

        <div className="border border-border bg-surface p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] sm:text-xs tracking-widest uppercase text-muted-foreground">
              Pending
            </p>
            <ShoppingBag className="w-4 h-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="text-2xl sm:text-3xl font-serif text-foreground">
            {orders === undefined ? "—" : pendingOrders}
          </p>
        </div>

        <div className="border border-border bg-surface p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] sm:text-xs tracking-widest uppercase text-muted-foreground">
              Revenue
            </p>
            <DollarSign className="w-4 h-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="text-2xl sm:text-3xl font-serif text-foreground">
            {orders === undefined ? "—" : `${totalRevenue.toFixed(2)}L.E`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Recent orders */}
        <div className="border border-border bg-surface">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border">
            <h2 className="text-sm font-medium text-foreground">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-accent hover:underline">
              View all
            </Link>
          </div>
          <div>
            {recentOrders === undefined && (
              <p className="px-4 sm:px-6 py-6 text-sm text-muted-foreground">Loading...</p>
            )}
            {recentOrders?.length === 0 && (
              <p className="px-4 sm:px-6 py-6 text-sm text-muted-foreground">No orders yet.</p>
            )}
            {recentOrders?.map((order) => (
              <Link
                key={order._id}
                href={`/admin/orders/${order._id}`}
                className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-border last:border-b-0 hover:bg-background transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm text-foreground truncate">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground capitalize">{order.status}</p>
                </div>
                <p className="text-sm text-foreground shrink-0 pl-3">${order.total.toFixed(2)}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Low stock alerts */}
        <div className="border border-border bg-surface">
          <div className="flex items-center gap-2 px-4 sm:px-6 py-4 border-b border-border">
            <AlertTriangle className="w-4 h-4 text-accent" strokeWidth={1.5} />
            <h2 className="text-sm font-medium text-foreground">Low Stock</h2>
          </div>
          <div>
            {lowStockProducts === undefined && (
              <p className="px-4 sm:px-6 py-6 text-sm text-muted-foreground">Loading...</p>
            )}
            {lowStockProducts?.length === 0 && (
              <p className="px-4 sm:px-6 py-6 text-sm text-muted-foreground">
                All products are well stocked.
              </p>
            )}
            {lowStockProducts?.map((product) => (
              <Link
                key={product._id}
                href={`/admin/products/${product._id}`}
                className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-border last:border-b-0 hover:bg-background transition-colors"
              >
                <p className="text-sm text-foreground truncate">{product.name}</p>
                <p className="text-xs text-red-500 shrink-0 pl-3">
                  {product.sizes && product.sizes.length > 0
                    ? `${product.sizes.reduce((sum, s) => sum + s.stock, 0)} left`
                    : `${product.stock} left`}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}