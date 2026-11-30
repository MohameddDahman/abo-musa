// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Keep each resized photo for 31 days. The default for remote photos is
    // one hour, after which the next view resizes it again - and every resize
    // counts against the account's 5,000 a month on Vercel's free plan. A
    // Convex file never changes (a new upload gets a new address), so a month
    // is safe.
    minimumCacheTTL: 2678400,
    // Product photos are uploaded to Convex storage. Allowing any host let
    // anyone run their own images through this site's optimizer, on the
    // account's monthly allowance.
    remotePatterns: [{ protocol: "https", hostname: "*.convex.cloud", pathname: "/api/storage/**" }],
  },
};

export default nextConfig;
