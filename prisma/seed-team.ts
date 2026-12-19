// Seed demo team members into the live database.
// Photos use ui-avatars.com (always available, no external dependency).
import { PrismaClient } from "../src/generated/prisma";

// ui-avatars generates initials-based avatars with custom colors
const avatar = (name: string, bg = "1a1a2e", color = "f5c842") =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bg}&color=${color}&size=200&font-size=0.45&bold=true&rounded=true`;

export async function seedTeam(prisma: PrismaClient) {
  console.log("🌱 Seeding team members...");

  const coreTeam = [
    {
      name: "Arjun Mehta",
      role: "President & Co-Founder",
      sortOrder: 1,
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      twitter: "https://twitter.com",
    },
    {
      name: "Priya Sharma",
      role: "Vice President",
      sortOrder: 2,
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      twitter: null,
    },
    {
      name: "Rohan Verma",
      role: "Head of Technology",
      sortOrder: 3,
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      twitter: null,
    },
    {
      name: "Sneha Kapoor",
      role: "Head of Design",
      sortOrder: 4,
      linkedin: "https://linkedin.com",
      github: null,
      twitter: "https://twitter.com",
    },
    {
      name: "Vikram Singh",
      role: "Head of Events",
      sortOrder: 5,
      linkedin: "https://linkedin.com",
      github: null,
      twitter: null,
    },
    {
      name: "Ananya Patel",
      role: "Head of Marketing",
      sortOrder: 6,
      linkedin: "https://linkedin.com",
      github: null,
      twitter: "https://twitter.com",
    },
    {
      name: "Karan Joshi",
      role: "Lead Engineer",
      sortOrder: 7,
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      twitter: null,
    },
    {
      name: "Divya Nair",
      role: "Community Manager",
      sortOrder: 8,
      linkedin: "https://linkedin.com",
      github: null,
      twitter: "https://twitter.com",
    },
  ];

  const advisors = [
    {
      name: "Dr. Suresh Rathi",
      role: "Technical Advisor",
      sortOrder: 20,
      linkedin: "https://linkedin.com",
      github: null,
      twitter: null,
    },
    {
      name: "Meera Iyer",
      role: "Startup & Growth Mentor",
      sortOrder: 21,
      linkedin: "https://linkedin.com",
      github: null,
      twitter: "https://twitter.com",
    },
    {
      name: "Aarav Gupta",
      role: "Industry Mentor — AI/ML",
      sortOrder: 22,
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      twitter: null,
    },
  ];

  const orgDepts = [
    { name: "Technical Team", department: "Technical Team", memberCount: 12, sortOrder: 30 },
    { name: "Design Team", department: "Design Team", memberCount: 8, sortOrder: 31 },
    { name: "Social Media Team", department: "Social Media Team", memberCount: 10, sortOrder: 32 },
    { name: "Events Team", department: "Events Team", memberCount: 15, sortOrder: 33 },
    { name: "Outreach Team", department: "Outreach Team", memberCount: 9, sortOrder: 34 },
    { name: "Content Team", department: "Content Team", memberCount: 7, sortOrder: 35 },
  ];

  // Seed core team
  for (const m of coreTeam) {
    await prisma.teamMember.upsert({
      where: { id: `core-${m.name.toLowerCase().replace(/\s+/g, "-")}` },
      update: { role: m.role, photoUrl: avatar(m.name), linkedin: m.linkedin, github: m.github, twitter: m.twitter },
      create: {
        id: `core-${m.name.toLowerCase().replace(/\s+/g, "-")}`,
        name: m.name,
        role: m.role,
        category: "CORE",
        photoUrl: avatar(m.name),
        linkedin: m.linkedin,
        github: m.github ?? null,
        twitter: m.twitter ?? null,
        sortOrder: m.sortOrder,
      },
    });
  }

  // Seed advisors
  for (const m of advisors) {
    await prisma.teamMember.upsert({
      where: { id: `advisor-${m.name.toLowerCase().replace(/\s+/g, "-")}` },
      update: { role: m.role, photoUrl: avatar(m.name, "0f0f23", "f5c842"), linkedin: m.linkedin, github: m.github, twitter: m.twitter },
      create: {
        id: `advisor-${m.name.toLowerCase().replace(/\s+/g, "-")}`,
        name: m.name,
        role: m.role,
        category: "ADVISOR",
        photoUrl: avatar(m.name, "0f0f23", "f5c842"),
        linkedin: m.linkedin,
        github: m.github ?? null,
        twitter: m.twitter ?? null,
        sortOrder: m.sortOrder,
      },
    });
  }

  // Seed organizing departments
  for (const d of orgDepts) {
    await prisma.teamMember.upsert({
      where: { id: `dept-${d.name.toLowerCase().replace(/\s+/g, "-")}` },
      update: { memberCount: d.memberCount },
      create: {
        id: `dept-${d.name.toLowerCase().replace(/\s+/g, "-")}`,
        name: d.name,
        role: "Department",
        category: "ORGANIZING_DEPT",
        department: d.department,
        memberCount: d.memberCount,
        sortOrder: d.sortOrder,
      },
    });
  }

  console.log(`✅ Seeded ${coreTeam.length} core team members`);
  console.log(`✅ Seeded ${advisors.length} advisors`);
  console.log(`✅ Seeded ${orgDepts.length} organizing departments`);
}

if (process.argv[1]?.includes("seed-team")) {
  const p = new PrismaClient();
  seedTeam(p)
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(async () => await p.$disconnect());
}
