import { PageHero } from '@/components/shared/PageHero';
import { CTABanner } from '@/components/shared/CTABanner';
import Image from 'next/image';
import { Users } from 'lucide-react';

// Dummy data – replace with real assets later
const POSTER_URL = 'https://via.placeholder.com/1200x600.png?text=HACKFORGE+2K26+Poster';
const REGISTRATION_LINK = 'https://unstop.com/hackforge-2k26';

const TRACKS = [
  { id: 't1', title: 'AI & ML', description: 'Build intelligent solutions using modern AI frameworks.' },
  { id: 't2', title: 'Web3 & Blockchain', description: 'Create decentralized apps, NFTs, and smart contracts.' },
  { id: 't3', title: 'Full‑Stack Development', description: 'End‑to‑end web applications with best‑in‑class UX.' },
  { id: 't4', title: 'Social Impact', description: 'Tech for good – address real world problems.' },
];

export default function Hackforge2026Page() {
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Hero */}
      <PageHero
        eyebrow="Hackathon"
        title={<>HACKFORGE <span className="gold-text">2K26</span></>}
        subtitle="Join the biggest CodeHive hackathon of the year. Compete, learn, and win great prizes."
      >
        <a
          href={REGISTRATION_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="px-8 py-3.5 rounded-full text-sm font-bold text-black bg-gradient-to-r from-[var(--ch-gold-700)] to-[var(--ch-gold-500)] inline-block"
        >
          Register on Unstop
        </a>
      </PageHero>

      {/* Poster */}
      <section className="max-w-5xl mx-auto px-6 lg:px-10 py-12">
        <div className="relative w-full h-0 pb-[50%]">
          <Image
            src={POSTER_URL}
            alt="HACKFORGE 2K26 Poster"
            fill
            className="object-cover rounded-2xl border border-[var(--ch-gold-700)]"
          />
        </div>
      </section>

      {/* Event Details */}
      <section className="max-w-5xl mx-auto px-6 lg:px-10 py-8">
        <h2 className="font-sora text-2xl font-bold text-white mb-4">Event Details</h2>
        <ul className="list-disc list-inside text-gray-300 space-y-2">
          <li><strong>Date:</strong> 12‑15 Nov 2026</li>
          <li><strong>Location:</strong> Virtual (global) + on‑site hub in Bengaluru</li>
          <li><strong>Duration:</strong> 48 hours of nonstop hacking</li>
          <li><strong>Prizes:</strong> Cash, swag, mentorship, and a possible seed fund</li>
        </ul>
      </section>

      {/* Tracks */}
      <section className="max-w-5xl mx-auto px-6 lg:px-10 py-8">
        <h2 className="font-sora text-2xl font-bold text-white mb-4">Tracks</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {TRACKS.map((track) => (
            <div key={track.id} className="rounded-2xl bg-[#0D0D1F]/60 border border-[var(--ch-border)] p-5">
              <h3 className="font-sora text-lg font-semibold text-white mb-2">{track.title}</h3>
              <p className="text-gray-400 text-sm">{track.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <CTABanner
        icon={<Users className="w-5 h-5 text-[var(--ch-gold-500)]" />}
        title="Ready to hack your way to glory?"
        subtitle="Secure your spot now – spaces fill up fast!"
        buttonLabel="Register on Unstop"
        href={REGISTRATION_LINK}
      />
    </main>
  );
}
