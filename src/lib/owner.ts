import { db } from "./db";
import { currentUser } from "./auth";
export async function ownerBusiness(businessId?: string) {
  const user = await currentUser();
  if (!user || (user.role !== "owner" && user.role !== "admin")) return null;
  const business = businessId
    ? await db.business.findUnique({ where: { id: businessId } })
    : await db.business.findFirst({ where: user.role === "admin" ? {} : { ownerId: user.id }, orderBy: { createdAt: "asc" } });
  if (!business) return null;
  if (user.role !== "admin" && business.ownerId !== user.id) return null;
  return { user, business };
}
