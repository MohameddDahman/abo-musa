// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  products: defineTable({
    name: v.string(),
    description: v.string(),
    price: v.number(),
    category: v.union(
      v.literal("jalabia"),
      v.literal("perfume"),
      v.literal("oud"),
      v.literal("sibha"),
      v.literal("underwear"),
      v.literal("accessories"),
      v.literal("footwear"),
    ),
    gender: v.union(v.literal("male"), v.literal("female"), v.literal("unisex")),
    image: v.string(),
    stock: v.number(),
    sizes: v.optional(
      v.array(
        v.object({
          size: v.string(),
          stock: v.number(),
        })
      )
    ),
  })
    .index("by_category", ["category"])
    .index("by_gender", ["gender"]),

  orders: defineTable({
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
    shippingCost: v.optional(v.number()),
    giftWrap: v.boolean(),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    paymentMethod: v.literal("cash_on_delivery"),
  }).index("by_status", ["status"]),

  
shippingRates: defineTable({
  governorate: v.string(),
  fee: v.number(),
}).index("by_governorate", ["governorate"]),
});