import { db } from "@/lib/db";
import Directory, { BizCard } from "@/components/Directory";
import Hero from "@/components/Hero";

export const dynamic = "force-dynamic";

export default async function Home() {
  const rows = await db.business.findMany({
    where: { active: true }, orderBy: { createdAt: "asc" },
    include: { services: { where: { active: true } }, reviews: { select: { rating: true } } },
  });
  const businesses: BizCard[] = rows.map((b) => ({
    id: b.id, slug: b.slug, name: b.name, nameEn: b.nameEn, category: b.category, city: b.city,
    address: b.address, emoji: b.emoji, gradient: b.gradient,
    rating: b.reviews.length ? b.reviews.reduce((a, r) => a + r.rating, 0) / b.reviews.length : 5,
    reviewCount: b.reviews.length,
    fromPrice: b.services.length ? Math.min(...b.services.map((s) => s.priceJod)) : null,
  }));
  const totalBookings = await db.booking.count();
  return (
    <>
      <Hero totalBookings={totalBookings} businessCount={businesses.length} />
      <Directory businesses={businesses} />
    </>
  );
}
