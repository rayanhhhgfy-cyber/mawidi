import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import BookingFlow from "@/components/BookingFlow";
import BizInfo from "@/components/BizInfo";

export const dynamic = "force-dynamic";

export default async function BusinessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = await db.business.findUnique({
    where: { slug },
    include: {
      services: { where: { active: true }, orderBy: { priceJod: "asc" } },
      staff: { where: { active: true } },
      hours: { orderBy: { dayOfWeek: "asc" } },
      reviews: { orderBy: { createdAt: "desc" }, take: 8 },
    },
  });
  if (!business || !business.active) notFound();
  const rating = business.reviews.length
    ? business.reviews.reduce((a, r) => a + r.rating, 0) / business.reviews.length : 5;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${business.gradient} p-8 text-white shadow-soft md:p-12`}>
        <div className="pattern absolute inset-0" />
        <div className="relative flex flex-wrap items-end gap-6">
          <span className="text-7xl drop-shadow-lg md:text-8xl">{business.emoji}</span>
          <div className="min-w-64 flex-1">
            <h1 className="font-display text-3xl font-bold md:text-5xl">{business.name}</h1>
            <p className="mt-2 max-w-2xl text-white/85">{business.description}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
              <span className="badge bg-white/20 text-white">⭐ {rating.toFixed(1)} ({business.reviews.length})</span>
              <span className="badge bg-white/20 text-white">📍 {business.city} — {business.address}</span>
              <span className="badge bg-white/20 text-white" dir="ltr">📞 {business.phone}</span>
            </div>
          </div>
          <a href="#book" className="btn bg-white px-7 py-3.5 text-lg text-ink shadow-soft hover:scale-105">احجز الآن ←</a>
        </div>
      </div>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <BookingFlow
          business={{ id: business.id, name: business.name, nameEn: business.nameEn, depositPercent: business.depositPercent }}
          services={business.services.map((s) => ({ id: s.id, name: s.name, nameEn: s.nameEn, durationMin: s.durationMin, priceJod: s.priceJod }))}
          staff={business.staff.map((s) => ({ id: s.id, name: s.name, title: s.title }))}
        />
        <BizInfo
          hours={business.hours.map((h) => ({ dayOfWeek: h.dayOfWeek, openMin: h.openMin, closeMin: h.closeMin, closed: h.closed }))}
          staff={business.staff.map((s) => ({ id: s.id, name: s.name, title: s.title }))}
          reviews={business.reviews.map((r) => ({ id: r.id, authorName: r.authorName, rating: r.rating, text: r.text }))}
        />
      </div>
    </div>
  );
}
