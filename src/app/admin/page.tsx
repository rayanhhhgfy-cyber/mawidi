import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");
  const [businesses, users, bookings] = await Promise.all([
    db.business.findMany({ include: { owner: { select: { name: true, email: true } }, _count: { select: { bookings: true, reviews: true } } }, orderBy: { createdAt: "asc" } }),
    db.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true }, orderBy: { createdAt: "asc" } }),
    db.booking.findMany({ take: 20, orderBy: { createdAt: "desc" }, include: { business: true, service: true } }),
  ]);
  const stats = {
    businesses: businesses.length, users: users.length,
    bookings: await db.booking.count(),
    revenue: (await db.booking.aggregate({ where: { status: "completed" }, _sum: { totalJod: true } }))._sum.totalJod || 0,
  };
  return <AdminPanel businesses={JSON.parse(JSON.stringify(businesses))} users={JSON.parse(JSON.stringify(users))}
    bookings={JSON.parse(JSON.stringify(bookings))} stats={stats} />;
}
