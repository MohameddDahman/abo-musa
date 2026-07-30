// convex/shipping.ts
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getShippingRates = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("shippingRates").collect();
  },
});

export const getShippingFee = query({
  args: { governorate: v.string() },
  handler: async (ctx, args) => {
    const rate = await ctx.db
      .query("shippingRates")
      .withIndex("by_governorate", (q) => q.eq("governorate", args.governorate))
      .unique();
    return rate?.fee ?? 0; // default to free if no rate is set yet
  },
});

export const setShippingRate = mutation({
  args: {
    governorate: v.string(),
    fee: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("shippingRates")
      .withIndex("by_governorate", (q) => q.eq("governorate", args.governorate))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { fee: args.fee });
    } else {
      await ctx.db.insert("shippingRates", args);
    }
  },
});