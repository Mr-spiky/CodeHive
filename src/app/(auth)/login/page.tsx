"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import { signIn } from "@/actions";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const pointerStartedOnBackdrop = useRef(false);

  const handleDismiss = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);

    let targetRoute = "/";
    try {
      const lastPublic = sessionStorage.getItem("codehive_last_public_route");
      if (
        lastPublic &&
        !lastPublic.startsWith("/login") &&
        !lastPublic.startsWith("/signup") &&
        !lastPublic.startsWith("/admin") &&
        !lastPublic.startsWith("/hive")
      ) {
        targetRoute = lastPublic;
      }
    } catch {
      targetRoute = "/";
    }

    router.push(targetRoute);
  }, [isClosing, router]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDismiss]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result = await signIn(email, password);
    setLoading(false);
    if (result?.error) {
      setError(result.error);
    } else if (result?.success) {
      const role = result.role;
      if (role === "SUPER_ADMIN" || role === "ADMIN") {
        router.replace("/admin");
      } else if (role === "CONTENT_ADMIN") {
        router.replace("/admin/content");
      } else {
        router.replace("/hive");
      }
      router.refresh();
    } else {
      setError("Login failed. Please try again.");
    }
  }

  return (
    <div
      role="presentation"
      onMouseDown={(e) => {
        pointerStartedOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && pointerStartedOnBackdrop.current) {
          handleDismiss();
        }
        pointerStartedOnBackdrop.current = false;
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05050F]/80 backdrop-blur-sm px-6"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-2xl bg-[#0D0D1F]/80 border border-[var(--ch-border)] p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close login window"
          className="absolute top-5 right-5 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X size={18} />
        </button>

        <h1 className="font-sora text-2xl font-bold text-white mb-1">Welcome back</h1>
        <p className="text-gray-500 text-sm mb-6">Sign in to your CodeHive account.</p>

        {error && <p className="text-sm text-red-400 mb-4" role="alert">{error}</p>}

        <label className="block text-xs text-gray-400 mb-1.5">Email or Username</label>
        <input
          type="text"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="e.g. superadmin or user@example.com"
          className="w-full mb-4 px-4 py-2.5 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-white text-sm focus:outline-none focus:border-[var(--ch-gold-500)]"
        />

        <label className="block text-xs text-gray-400 mb-1.5">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-6 px-4 py-2.5 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-white text-sm focus:outline-none focus:border-[var(--ch-gold-500)]"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-full bg-gradient-to-r from-[var(--ch-gold-700)] to-[var(--ch-gold-500)] text-black font-bold text-sm disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <p className="text-center text-sm text-gray-500 mt-5">
          No account? <Link href="/signup" className="text-[var(--ch-gold-500)] font-medium">Sign up</Link>
        </p>
      </form>
    </div>
  );
}
