import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import OwnerDashboard from "@/components/OwnerDashboard";
import { todayStr } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role === "admin") redirect("/admin");
  if (user.role !== "owner") redirect("/my");
  const businesses = await db.business.findMany({
    where: { ownerId: user.id }, orderBy: { createdAt: "asc" },
    include: {
      services: { where: { active: true } }, staff: { where: { active: true } },
      hours: { orderBy: { dayOfWeek: "asc" } },
      bookings: { include: { service: true, staff: true, business: true }, orderBy: [{ date: "desc" }, { startMin: "asc" }], take: 300 },
      reviews: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
  const today = todayStr();
  const weekStart = todayStr(-6), monthStart = todayStr(-29);
  const all = businesses.flatMap((b) => b.bookings);
  const revenue = (from: string) => all.filter((b) => b.status === "completed" && b.date >= from && b.date <= today)
    .reduce((a, b) => a + b.totalJod, 0);
  const stats = {
    todayCount: all.filter((b) => b.date === today && ["pending", "confirmed"].includes(b.status)).length,
    pendingCount: all.filter((b) => b.status === "pending" && b.date >= today).length,
    revenueToday: revenue(today), revenueWeek: revenue(weekStart), revenueMonth: revenue(monthStart),
  };
  return <OwnerDashboard businesses={JSON.parse(JSON.stringify(businesses))} stats={stats} today={today} />;
}
