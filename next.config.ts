import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  outputFileTracingIncludes: {
    "/**": ["./src/generated/prisma/**/*", "./prisma/schema.prisma"],
  },
};

export default nextConfig;
