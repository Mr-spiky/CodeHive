import { PageHero } from "@/components/shared/PageHero";
import { CTABanner } from "@/components/shared/CTABanner";
import { Users } from "lucide-react";

// ─── Demo data ───────────────────────────────────────────────
const PROJECTS = [
  {
    id: "p1",
    title: "CodeHive Platform Revamp",
    description: "Full redesign of the CodeHive learning platform with a dark‑gold aesthetic, modular components and real‑time gamification.",
    imageUrl: null,
    tags: ["frontend", "design", "gamification"],
  },
  {
    id: "p2",
    title: "Community Challenge Engine",
    description: "Built a scalable challenge‑tracking engine that awards XP, badges and leaderboard positions for hackathon participation.",
    imageUrl: null,
    tags: ["backend", "xp", "leaderboard"],
  },
  {
    id: "p3",
    title: "Partner Integration Dashboard",
    description: "A partner‑facing dashboard where sponsors can upload logos, view event metrics and request co‑branding.",
    imageUrl: null,
    tags: ["admin", "dashboard", "partners"],
  },
];

const PARTNERS = [
  { id: "partner1", name: "TechNova", logoUrl: null },
  { id: "partner2", name: "CodeSphere", logoUrl: null },
  { id: "partner3", name: "DevLabs", logoUrl: null },
];
// ────────────────────────────────────────────────────────────────

export default function ProjectsPage() {
  return (
    <main className="min-h-screen bg-[#0A0A0A]">
      <PageHero
        eyebrow="Projects"
        title={<>Showcasing CodeHive's Work</>}
        subtitle="A curated gallery of past projects, activities and long‑term partners."
      />

      {/* Project Gallery */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
        <h2 className="font-sora text-xl font-bold text-white mb-6">Our Projects</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROJECTS.map((p) => (
            <div key={p.id} className="rounded-2xl bg-[#0D0D1F]/60 border border-[var(--ch-border)] p-5 flex flex-col h-full">
              <h3 className="font-sora text-lg font-semibold text-white mb-2">{p.title}</h3>
              <p className="text-gray-400 text-sm flex-1 mb-4">{p.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className="text-xs px-2 py-0.5 rounded bg-[var(--ch-gold-700)]/20 text-gray-300">{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Partners */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-8 bg-[#0D0D1F]/30 rounded-2xl">
        <h2 className="font-sora text-xl font-bold text-white mb-4">Long‑Term Partners</h2>
        <div className="flex flex-wrap items-center gap-6">
          {PARTNERS.map((partner) => (
            <div key={partner.id} className="flex items-center space-x-2">
              <div className="w-10 h-10 rounded-full bg-[var(--ch-gold-700)]/30 flex items-center justify-center text-gray-300">
                {partner.name.charAt(0)}
              </div>
              <span className="text-gray-300">{partner.name}</span>
            </div>
          ))}
        </div>
      </section>

      <CTABanner
        icon={<Users className="w-5 h-5 text-[var(--ch-gold-500)]" />}
        title="Want to collaborate on a new project?"
        subtitle="Reach out and let’s build something impactful together."
        buttonLabel="Contact Us"
        href="/contact"
      />
    </main>
  );
}
