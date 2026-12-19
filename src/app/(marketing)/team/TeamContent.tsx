import { prisma } from '@/lib/prisma';
import { PageHero } from '@/components/shared/PageHero';
import { StatStrip } from '@/components/shared/StatStrip';
import { CTABanner } from '@/components/shared/CTABanner';
import { Users } from 'lucide-react';
import TeamList from '@/components/team/TeamList';
import { COMMUNITY_LINK } from "@/lib/data/constants";

type TeamMemberRow = {
  id: string;
  name: string;
  role: string;
  category: string;
  bio: string | null;
  photoUrl: string | null;
  linkedin: string | null;
  twitter: string | null;
  github: string | null;
  website: string | null;
  department: string | null;
  memberCount: number | null;
};

export default async function TeamContent() {
  const members: TeamMemberRow[] = await prisma.teamMember.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });
  const core = members.filter((m) => m.category === 'CORE');
  const advisors = members.filter((m) => m.category === 'ADVISOR');
  const orgDepts = members.filter((m) => m.category === 'ORGANIZING_DEPT');

  const stats = [
    { value: `${core.length + advisors.length}+`, label: 'Team Members' },
    { value: `${core.length}`, label: 'Core Members' },
  ];

  return (
    <main className="min-h-screen bg-[#0A0A0A]">
      <PageHero
        eyebrow="Our Team"
        title={<>The People Behind <span className="gold-text">CodeHive</span></>}
        subtitle="A passionate team of builders, creators and problem solvers working together to empower the developer community."
      >
        <a
          href="#join"
          className="px-8 py-3.5 rounded-full text-sm font-bold text-black bg-gradient-to-r from-[var(--ch-gold-700)] to-[var(--ch-gold-500)] inline-block"
        >
          Join Our Team
        </a>
      </PageHero>
      <StatStrip stats={stats} />
      <TeamList core={core} advisors={advisors} orgDepts={orgDepts} />
      <CTABanner
        icon={<Users className="w-5 h-5 text-[var(--ch-gold-500)]" />}
        title="Want to join our amazing team?"
        subtitle="We're always looking for passionate individuals to build the future with us."
        buttonLabel="Join Community"
        href={COMMUNITY_LINK}
      />
    </main>
  );
}
