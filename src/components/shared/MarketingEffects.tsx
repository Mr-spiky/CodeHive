"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const CustomCursor = dynamic(
  () => import("@/components/shared/CustomCursor").then((m) => m.CustomCursor),
  { ssr: false }
);
const HiveNetwork = dynamic(
  () => import("@/components/shared/HiveNetwork").then((m) => m.HiveNetwork),
  { ssr: false }
);
const AmbientParticles = dynamic(
  () => import("@/components/shared/AmbientParticles").then((m) => m.AmbientParticles),
  { ssr: false }
);
const VisitorBadge = dynamic(
  () => import("@/components/shared/VisitorBadge").then((m) => m.VisitorBadge),
  { ssr: false }
);
const HivePreloader = dynamic(
  () => import("@/components/shared/HivePreloader").then((m) => m.HivePreloader),
  { ssr: false }
);

export function MarketingEffects() {
  const pathname = usePathname() || "/";

  const isUtilityRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup");

  useEffect(() => {
    if (
      !isUtilityRoute &&
      !pathname.startsWith("/hive")
    ) {
      sessionStorage.setItem("codehive_last_public_route", pathname);
    }
  }, [pathname, isUtilityRoute]);

  if (isUtilityRoute) {
    return null;
  }

  return (
    <>
      <CustomCursor />
      <HiveNetwork />
      <AmbientParticles />
      <VisitorBadge />
      <HivePreloader />
    </>
  );
}

