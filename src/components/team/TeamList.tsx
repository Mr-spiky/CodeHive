"use client";

import { useState } from "react";
import { TeamMemberCard } from "@/components/team/TeamMemberCard";
import { MemberModal } from "@/components/team/MemberModal";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  photoUrl: string | null;
  linkedin?: string | null;
  github?: string | null;
  twitter?: string | null;
  website?: string | null;
  bio?: string | null;
}

interface TeamListProps {
  core: TeamMember[];
  advisors: TeamMember[];
  orgDepts: TeamMember[]; // not used for cards, but kept for possible future expansion
}

export default function TeamList({ core, advisors, orgDepts }: TeamListProps) {
  const [selected, setSelected] = useState<TeamMember | null>(null);
  const [open, setOpen] = useState(false);

  const handleOpen = (member: TeamMember) => {
    setSelected(member);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelected(null);
  };

  const renderSection = (title: string, members: TeamMember[]) => (
    <section className="max-w-7xl mx-auto px-6 lg:px-10 py-8">
      <h2 className="text-2xl font-sora font-semibold text-white mb-6">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {members.map((m) => (
          <div key={m.id} onClick={() => handleOpen(m)} className="cursor-pointer">
            <TeamMemberCard
              name={m.name}
              role={m.role}
              photoUrl={m.photoUrl}
              linkedin={m.linkedin ?? null}
              github={m.github ?? null}
              twitter={m.twitter ?? null}
            />
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <>
      {core.length > 0 && renderSection("Core Team", core)}
      {advisors.length > 0 && renderSection("Advisors & Mentors", advisors)}
      {/* Org departments could be displayed differently; omitted for brevity */}

      <MemberModal open={open} onClose={handleClose} member={selected} />
    </>
  );
}
