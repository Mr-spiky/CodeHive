"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

const DynamicLenis = dynamic(
  () => import("lenis/react").then((m) => m.ReactLenis),
  { ssr: false }
);

export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const skipLenis =
    reducedMotion ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup");

  if (skipLenis) {
    return <>{children}</>;
  }

  return (
    <DynamicLenis
      root
      options={{
        lerp: 0.12,
        duration: 0.75,
        smoothWheel: true,
        wheelMultiplier: 1.05,
        touchMultiplier: 1.3,
      }}
    >
      {children}
    </DynamicLenis>
  );
}
