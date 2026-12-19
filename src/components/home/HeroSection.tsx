"use client";
import { useState } from "react";
import Link from "next/link";
import { Users, Trophy, Code2, Rocket, Network, GraduationCap, GitBranch } from "lucide-react";
import { COMMUNITY_LINK } from "@/lib/data/constants";

const ORBIT_NODES = [
  { label: "Hackathons", icon: Trophy, angle: -90 },
  { label: "Projects", icon: Rocket, angle: -30 },
  { label: "Networking", icon: Network, angle: 30 },
  { label: "Mentorship", icon: GraduationCap, angle: 90 },
  { label: "Open Source", icon: GitBranch, angle: 150 },
  { label: "Workshops", icon: Code2, angle: 210 },
];

const RADIUS = 170;
const CENTER = 230;

const COMPUTED_NODES = ORBIT_NODES.map((node, i) => {
  const rad = (node.angle * Math.PI) / 180;
  return {
    ...node,
    index: i,
    x: CENTER + RADIUS * Math.cos(rad),
    y: CENTER + RADIUS * Math.sin(rad),
  };
});

function HiveConstellation() {
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);

  return (
    <div className="relative w-full max-w-[460px] aspect-square mx-auto flex items-center justify-center">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-[460px] h-[460px] flex-shrink-0 origin-center scale-[0.65] min-[400px]:scale-[0.75] sm:scale-[0.9] lg:scale-100 transition-transform duration-300 pointer-events-auto">
          <svg viewBox="0 0 460 460" className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            <defs>
              <linearGradient id="laserGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="460" y2="460">
                <stop offset="0%" stopColor="#FFF8DC" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#FFD700" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#B8860B" stopOpacity="0.25" />
              </linearGradient>
            </defs>

            {COMPUTED_NODES.map((node) => {
              const isHovered = hoveredNode === node.index;
              return (
                <g key={node.label}>
                  <line
                    x1={CENTER}
                    y1={CENTER}
                    x2={node.x}
                    y2={node.y}
                    stroke="url(#laserGrad)"
                    strokeWidth={isHovered ? 2.5 : 1}
                    strokeOpacity={isHovered ? 1 : 0.4}
                    strokeDasharray={isHovered ? "none" : "6 4"}
                    className="transition-opacity duration-200"
                  />
                  <circle r={isHovered ? "3" : "1.8"} fill="#FFF8DC" opacity={isHovered ? 1 : 0.75}>
                    <animateMotion
                      path={`M ${CENTER} ${CENTER} L ${node.x} ${node.y}`}
                      dur={`${2.4 + (node.index % 3) * 0.5}s`}
                      repeatCount="indefinite"
                      begin={`${node.index * 0.35}s`}
                    />
                  </circle>
                </g>
              );
            })}
          </svg>

          {/* Core Hive Reactor */}
          <div
            className="absolute flex items-center justify-center pointer-events-none"
            style={{ left: CENTER - 70, top: CENTER - 70, width: 140, height: 140 }}
          >
            <div
              className="absolute inset-0 rounded-full animate-pulse"
              style={{ background: "radial-gradient(circle, rgba(244,162,39,0.28) 0%, rgba(201,162,39,0.06) 55%, transparent 75%)" }}
            />

            <div
              className="absolute w-28 h-28 border border-[var(--ch-gold-400)]/50 animate-[spin_16s_linear_infinite] will-change-transform"
              style={{
                clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
              }}
            />

            <div
              className="absolute w-20 h-20 border border-dashed border-[var(--ch-gold-300)]/70 animate-[spin_10s_linear_infinite_reverse] will-change-transform"
              style={{
                clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
              }}
            />

            <div
              className="relative w-16 h-16 shadow-[0_0_32px_rgba(255,215,0,0.65)] animate-float will-change-transform"
              style={{
                clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                background: "linear-gradient(135deg, #FFF8DC 0%, #FFD700 35%, #B8860B 75%, #3A2500 100%)",
              }}
            >
              <div
                className="absolute inset-1 bg-gradient-to-tr from-transparent via-white/40 to-transparent"
                style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
              />
            </div>
          </div>

          {COMPUTED_NODES.map((node) => {
            const Icon = node.icon;
            const isHovered = hoveredNode === node.index;

            return (
              <div
                key={node.label}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                style={{ left: node.x, top: node.y }}
                onMouseEnter={() => setHoveredNode(node.index)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                <div
                  className={`relative w-16 h-16 flex items-center justify-center bg-[#0D0D1F]/85 rounded-2xl border transition-transform duration-200 ${
                    isHovered
                      ? "border-[var(--ch-gold-400)] shadow-[0_0_20px_rgba(255,215,0,0.45)] scale-110 -translate-y-1"
                      : "border-[var(--ch-border)] shadow-lg"
                  }`}
                >
                  <Icon
                    className={`w-7 h-7 transition-colors duration-200 ${
                      isHovered ? "text-[#FFF8DC]" : "text-[var(--ch-gold-500)]"
                    }`}
                  />
                  <div className="absolute inset-0 rounded-2xl border border-white/5 pointer-events-none" />
                </div>

                <span
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 text-sm font-bold whitespace-nowrap transition-colors duration-200 ${
                    isHovered
                      ? "text-[var(--ch-gold-300)]"
                      : "text-gray-400"
                  }`}
                >
                  {node.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-[#05050F] pt-20">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-[-15%] left-[-12%] w-[640px] h-[640px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(201,162,39,0.16) 0%, transparent 68%)" }}
        />
        <div
          className="absolute bottom-[-22%] right-[-10%] w-[560px] h-[560px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(244,162,39,0.11) 0%, transparent 68%)" }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 py-16 grid lg:grid-cols-2 gap-16 items-center">
        <div className="text-center lg:text-left">
          <h1 className="font-sora text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.08] mb-6 tracking-tight">
            Build.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C9A227] to-[#F4A227]">Connect.</span>
            <br />
            Grow{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F4A227] to-[#B8860B]">Together.</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-xl mx-auto lg:mx-0 mb-10 leading-relaxed">
            CodeHive is a student-driven developer community where ideas turn into impact.{" "}
            <span className="text-white font-medium">Join events, build projects, and grow with amazing people.</span>
          </p>
          <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-5">
            <Link
              href={COMMUNITY_LINK}
              className="group relative px-8 py-4 text-base font-bold text-black bg-gradient-to-r from-[#C9A227] via-[#D4AF37] to-[#F4A227] rounded-full transition-transform duration-200 hover:shadow-[0_0_30px_rgba(244,162,39,0.35)] hover:scale-[1.03] active:scale-95 w-full sm:w-auto"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <Users className="w-5 h-5" /> Join Community
              </span>
            </Link>
            <Link
              href="/events"
              className="px-8 py-4 text-base font-semibold text-white border border-white/10 rounded-full hover:border-[#F4A227]/50 hover:bg-[#F4A227]/10 transition-transform duration-200 hover:scale-[1.03] active:scale-95 w-full sm:w-auto"
            >
              Explore Events
            </Link>
          </div>
        </div>
        <HiveConstellation />
      </div>
    </section>
  );
}
