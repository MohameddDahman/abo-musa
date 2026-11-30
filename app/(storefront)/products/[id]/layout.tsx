/**
 * The product page is drawn in the browser from live Convex data, so what the
 * server sends is the same shell for every product. Without this, that shell
 * was rendered by a server function on every visit and every link prefetch.
 * An empty list renders each product's shell on its first visit, then serves
 * it from the cache. (It lives here because page.tsx is a client component.)
 */
export function generateStaticParams() {
  return [];
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}
