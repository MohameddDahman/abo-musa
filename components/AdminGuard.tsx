// components/AdminGuard.tsx
"use client";

import { useState, useSyncExternalStore, ReactNode } from "react";

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "abomusa123";

// Helper to subscribe to client hydration state safely
const emptySubscribe = () => () => {};
function useIsHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,  // Client value
    () => false  // Server value (during SSR)
  );
}

// Helper to safely read localStorage synchronously on the client
function useAdminAuth() {
  return useSyncExternalStore(
    emptySubscribe,
    () => localStorage.getItem("admin_authenticated") === "true",
    () => false
  );
}

export default function AdminGuard({ children }: { children: ReactNode }) {
  const isHydrated = useIsHydrated();
  const storedAuth = useAdminAuth();

  // Local state for inline login changes
  const [isAuthenticatedOverride, setIsAuthenticatedOverride] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const isAuthenticated = isAuthenticatedOverride ?? storedAuth;

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem("admin_authenticated", "true");
      setIsAuthenticatedOverride(true);
      setError(false);
    } else {
      setError(true);
    }
  }

  function handleLogout() {
    localStorage.removeItem("admin_authenticated");
    setIsAuthenticatedOverride(false);
  }

  // Prevent flash during initial client hydration
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-xs tracking-widest uppercase text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm border border-border p-8 bg-surface shadow-sm">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-serif text-foreground mb-2">Abomusa Admin</h1>
            <p className="text-xs tracking-widest text-accent uppercase">Protected Access</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">
                Passcode
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                placeholder="••••••••"
                className={`w-full border-b py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
                  error ? "border-red-400" : "border-border focus:border-foreground"
                }`}
                autoFocus
              />
              {error && (
                <p className="text-[11px] text-red-500 mt-2">Invalid passcode provided.</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity"
            >
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Top Bar with Logout Button */}
      <div className="bg-surface border-b border-border px-6 py-3 flex justify-between items-center text-xs">
        <span className="text-muted-foreground uppercase tracking-wider text-[10px]">
          Admin Session Active
        </span>
        <button
          onClick={handleLogout}
          className="text-accent hover:text-foreground uppercase tracking-widest text-[10px] transition-colors"
        >
          Sign Out
        </button>
      </div>
      {children}
    </div>
  );
}