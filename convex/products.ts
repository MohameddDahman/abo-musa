// convex/products.ts
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getProducts = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("products").collect();
  },
});

export const getProduct = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.productId);
  },
});

// Step 1 of upload: the browser asks Convex for a one-time upload URL
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const createProduct = mutation({
  args: {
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
    imageStorageId: v.id("_storage"),
    stock: v.number(),
    sizes: v.optional(
      v.array(
        v.object({
          size: v.string(),
          stock: v.number(),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const { imageStorageId, ...rest } = args;

    const imageUrl = await ctx.storage.getUrl(imageStorageId);
    if (!imageUrl) {
      throw new Error("Failed to resolve uploaded image URL");
    }

    return await ctx.db.insert("products", {
      ...rest,
      image: imageUrl,
    });
  },
});


export const updateProduct = mutation({
  args: {
    productId: v.id("products"),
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
    imageStorageId: v.optional(v.id("_storage")), // only present if a new image was uploaded
    stock: v.number(),
    sizes: v.optional(
      v.array(
        v.object({
          size: v.string(),
          stock: v.number(),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const { productId, imageStorageId, ...rest } = args;

    let image: string | undefined;
    if (imageStorageId) {
      const resolvedUrl = await ctx.storage.getUrl(imageStorageId);
      if (!resolvedUrl) {
        throw new Error("Failed to resolve uploaded image URL");
      }
      image = resolvedUrl;
    }

    await ctx.db.patch(productId, {
      ...rest,
      ...(image ? { image } : {}),
    });
  },
});
export const deleteProduct = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.productId);
  },
});