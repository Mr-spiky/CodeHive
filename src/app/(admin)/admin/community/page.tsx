import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
  CommunityManagementTabs,
  AdminSuccessStoryRow,
  AdminTestimonialRow,
} from "@/components/admin/CommunityManagementTabs";

export default async function AdminCommunityPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  const ALLOWED = ["SUPER_ADMIN", "ADMIN", "CONTENT_ADMIN"];
  if (!ALLOWED.includes(user.role)) {
    redirect("/");
  }

  const [rawTestimonials, rawStories] = await Promise.all([
    prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.successStory.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  const testimonials: AdminTestimonialRow[] = rawTestimonials.map((t) => ({
    id: t.id,
    authorName: t.authorName,
    authorRole: t.authorRole,
    quote: t.quote,
    rating: t.rating,
    avatarUrl: t.avatarUrl,
    published: t.published,
    createdAt: t.createdAt.toISOString(),
  }));

  const stories: AdminSuccessStoryRow[] = rawStories.map((s) => ({
    id: s.id,
    title: s.title,
    summary: s.summary,
    iconKey: s.iconKey,
    imageUrl: s.imageUrl,
    linkUrl: s.linkUrl,
    published: s.published,
    createdAt: s.createdAt.toISOString(),
  }));

  const canManagePublishing = user.role === "SUPER_ADMIN" || user.role === "ADMIN";

  return (
    <CommunityManagementTabs
      initialTestimonials={testimonials}
      initialStories={stories}
      canPublish={canManagePublishing}
      canDelete={canManagePublishing}
    />
  );
}

