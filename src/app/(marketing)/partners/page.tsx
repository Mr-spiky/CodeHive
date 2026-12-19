import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/shared/PageHero";
import { CTABanner } from "@/components/shared/CTABanner";
import { Users, Handshake, Globe, Star } from "lucide-react";

export const revalidate = 0;

interface PartnerRow {
  id: string;
  name: string;
  category: string;
  shortDescription: string | null;
  logoUrl: string;
  website: string | null;
  featured: boolean;
}

export default async function PartnersPage() {
  const partners: PartnerRow[] = await prisma.partner.findMany({
    where: { isActive: true },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <main className="min-h-screen bg-[#0A0A0A]">
      <PageHero
        eyebrow="Partnerships"
        title={<>Collaborate with <span className="gold-text">CodeHive</span></>}
        subtitle="We partner with industry leaders, educational platforms, and tech organizations to empower the next generation of builders."
      />

      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="flex items-center gap-3 mb-8">
          <Handshake className="w-6 h-6 text-[var(--ch-gold-500)]" />
          <h2 className="font-sora text-2xl font-bold text-white">Our Partners</h2>
        </div>

        {partners.length === 0 ? (
          <div className="rounded-2xl bg-[#0D0D1F]/60 border border-[var(--ch-border)] p-12 text-center">
            <p className="text-gray-400 text-base mb-2">No partner logos listed yet.</p>
            <p className="text-gray-600 text-sm">
              We are actively exploring collaborations for our upcoming offline hackathons and developer meetups.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {partners.map((p) => (
              <div
                key={p.id}
                className={`rounded-2xl bg-[#0D0D1F]/60 border p-6 flex flex-col items-center justify-center text-center hover:border-[var(--ch-gold-500)]/40 transition-colors ${
                  p.featured ? "border-[var(--ch-gold-500)]/50" : "border-[var(--ch-border)]"
                }`}
              >
                {p.featured && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-black bg-[var(--ch-gold-500)] px-2.5 py-0.5 rounded-full mb-3">
                    <Star size={10} /> Featured Partner
                  </span>
                )}
                <div className="h-16 flex items-center justify-center mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.logoUrl} alt={p.name} width={160} height={48} loading="lazy" decoding="async" className="max-h-12 max-w-full w-auto object-contain" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] mb-1">
                  {p.category}
                </span>
                <h3 className="font-sora font-semibold text-white text-sm mb-1">{p.name}</h3>
                {p.shortDescription && (
                  <p className="text-gray-400 text-xs mt-1 line-clamp-2">{p.shortDescription}</p>
                )}
                {p.website && (
                  <a href={p.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-[var(--ch-gold-500)] hover:underline mt-2">
                    <Globe size={12} /> Visit Website
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <CTABanner
        icon={<Users className="w-5 h-5 text-[var(--ch-gold-500)]" />}
        title="Want to become a CodeHive Partner?"
        subtitle="Reach out to discuss sponsorship opportunities for our student developer programs."
        buttonLabel="Contact Our Team"
        href="/contact"
      />
    </main>
  );
}
