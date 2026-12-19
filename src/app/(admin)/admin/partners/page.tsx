import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
  PartnerManagementTable,
  AdminPartnerRow,
} from "@/components/admin/PartnerManagementTable";

export default async function AdminPartnersPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  const ALLOWED = ["SUPER_ADMIN", "ADMIN"];
  if (!ALLOWED.includes(user.role)) {
    redirect(user.role === "CONTENT_ADMIN" ? "/admin/content" : "/");
  }

  const rawPartners = await prisma.partner.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const partners: AdminPartnerRow[] = rawPartners.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    shortDescription: p.shortDescription,
    description: p.description,
    logoUrl: p.logoUrl,
    coverUrl: p.coverUrl,
    website: p.website,
    linkedin: p.linkedin,
    instagram: p.instagram,
    twitter: p.twitter,
    sortOrder: p.sortOrder,
    featured: p.featured,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return <PartnerManagementTable initialPartners={partners} />;
}

