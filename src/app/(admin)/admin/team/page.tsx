import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
  TeamManagementTable,
  AdminTeamRow,
} from "@/components/admin/TeamManagementTable";

export default async function AdminTeamPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  const ALLOWED = ["SUPER_ADMIN", "ADMIN"];
  if (!ALLOWED.includes(user.role)) {
    redirect(user.role === "CONTENT_ADMIN" ? "/admin/content" : "/");
  }

  const rawMembers = await prisma.teamMember.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const members: AdminTeamRow[] = rawMembers.map((m) => ({
    id: m.id,
    name: m.name,
    role: m.role,
    category: m.category,
    bio: m.bio,
    email: m.email,
    photoUrl: m.photoUrl,
    linkedin: m.linkedin,
    twitter: m.twitter,
    github: m.github,
    website: m.website,
    department: m.department,
    memberCount: m.memberCount,
    sortOrder: m.sortOrder,
    isActive: m.isActive,
    featured: m.featured,
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  }));

  return <TeamManagementTable initialMembers={members} />;
}

