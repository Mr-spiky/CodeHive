"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const HEX_POSITIONS = [
  { x: 0, y: 0 },
  { x: 0, y: -40 }, { x: 35, y: -20 }, { x: 35, y: 20 },
  { x: 0, y: 40 }, { x: -35, y: 20 }, { x: -35, y: -20 },
  { x: 0, y: -80 }, { x: 35, y: -60 }, { x: 70, y: -40 },
  { x: 70, y: 0 }, { x: 70, y: 40 }, { x: 35, y: 60 },
  { x: 0, y: 80 }, { x: -35, y: 60 }, { x: -70, y: 40 },
  { x: -70, y: 0 }, { x: -70, y: -40 }, { x: -35, y: -60 },
];

const START_POSITIONS = HEX_POSITIONS.map((_, i) => {
  const angle = i * 137.5 * (Math.PI / 180);
  const distance = 650 + ((i * 113) % 450);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    rotate: ((i * 97) % 360) - 180,
  };
});

export function HivePreloader() {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("codehive_preloader_played")) return;
      sessionStorage.setItem("codehive_preloader_played", "true");
    } catch {
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 750);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 z-[9999] bg-[#05050F] flex items-center justify-center overflow-hidden pointer-events-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: "easeOut" } }}
        >
          <motion.div
            className="relative flex items-center justify-center"
            initial={{ scale: 0.95, opacity: 1 }}
            animate={{ scale: [0.95, 1, 1.06, 1.4], opacity: [1, 1, 1, 0] }}
            transition={{ times: [0, 0.55, 0.8, 1], duration: 0.75, ease: "easeInOut" }}
          >
            {HEX_POSITIONS.map((pos, i) => (
              <motion.div
                key={i}
                className="absolute w-10 h-10 bg-gradient-to-br from-[var(--ch-gold-500)] to-[var(--ch-gold-900)]"
                style={{
                  clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                  marginLeft: pos.x,
                  marginTop: pos.y,
                }}
                initial={{
                  x: START_POSITIONS[i].x,
                  y: START_POSITIONS[i].y,
                  scale: 0,
                  rotate: START_POSITIONS[i].rotate,
                }}
                animate={{ x: 0, y: 0, scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 140,
                  damping: 16,
                  delay: i * 0.015,
                }}
              />
            ))}
          </motion.div>

          <div className="absolute bottom-10 left-10 font-inter text-[var(--ch-gold-500)] text-xs tracking-widest uppercase opacity-60">
            <p>Initializing CodeHive Core...</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
