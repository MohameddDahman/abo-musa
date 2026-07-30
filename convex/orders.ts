// convex/orders.ts
// convex/orders.ts
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getOrders = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("orders").order("desc").collect();
  },
});

export const getOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.orderId);
  },
});

export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orderId, { status: args.status });
  },
});



export const createOrder = mutation({
  args: {
    customerName: v.string(),
    phone: v.string(),
    governorate: v.string(),
    city: v.string(),
    street: v.string(),
    postalCode: v.optional(v.string()),
    items: v.array(
      v.object({
        productId: v.id("products"),
        name: v.string(),
        price: v.number(),
        quantity: v.number(),
        size: v.optional(v.string()),
      })
    ),
    total: v.number(),
    giftWrap: v.boolean(), // ← this line must be present
  },

  handler: async (ctx, args) => {
    for (const item of args.items) {
      const product = await ctx.db.get(item.productId);
      if (!product) {
        throw new Error(`Product not found: ${item.name}`);
      }

      if (item.size && product.sizes) {
        const sizeEntry = product.sizes.find((s) => s.size === item.size);
        if (!sizeEntry || sizeEntry.stock < item.quantity) {
          throw new Error(`Not enough stock for ${item.name} (size ${item.size})`);
        }
        const updatedSizes = product.sizes.map((s) =>
          s.size === item.size ? { ...s, stock: s.stock - item.quantity } : s
        );
        await ctx.db.patch(item.productId, { sizes: updatedSizes });
      } else {
        if (product.stock < item.quantity) {
          throw new Error(`Not enough stock for ${item.name}`);
        }
        await ctx.db.patch(item.productId, { stock: product.stock - item.quantity });
      }
    }

    const orderId = await ctx.db.insert("orders", {
      customerName: args.customerName,
      phone: args.phone,
      governorate: args.governorate,
      city: args.city,
      street: args.street,
      postalCode: args.postalCode,
      items: args.items,
      total: args.total,
      giftWrap: args.giftWrap, // ← and this line in the insert
      status: "pending",
      paymentMethod: "cash_on_delivery",
    });

    return orderId;
  },
});