import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeHive - Build. Connect. Grow Together.",
  description: "CodeHive is a student-driven developer community where ideas turn into impact.",
};

import { SmoothScroll } from "@/components/shared/SmoothScroll";
import { MarketingEffects } from "@/components/shared/MarketingEffects";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#05050F] antialiased">
        {/* GPU-composited ambient honeycomb grid */}
        <div
          className="fixed inset-0 pointer-events-none -z-20 opacity-35"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='69.2820323027551' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M40 17.32050807568877l-20 11.547005383792516L0 17.32050807568877 0 0l20-11.547005383792515L40 0zM0 51.96152422706631l20-11.547005383792514 20 11.547005383792514 0 17.32050807568877-20 11.547005383792513L0 69.2820323027551z' fill='none' stroke='rgba(255,215,0,0.06)' stroke-width='1'/%3E%3C/svg%3E")`,
          }}
        />
        <MarketingEffects />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
