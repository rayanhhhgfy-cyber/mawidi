import { PrismaClient } from "@prisma/client";
import { scryptSync, randomBytes } from "crypto";

const db = new PrismaClient();
function hash(p: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(p, salt, 64).toString("hex")}`;
}
function dstr(offset: number) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
let refN = 1000;
const ref = () => `MWD-${refN++}`;

async function main() {
  await db.notification.deleteMany(); await db.review.deleteMany(); await db.booking.deleteMany();
  await db.workingHours.deleteMany(); await db.staff.deleteMany(); await db.service.deleteMany();
  await db.business.deleteMany(); await db.user.deleteMany();

  const admin = await db.user.create({ data: { name: "مدير موعدي", email: "admin@mawidi.jo", phone: "0790000001", passwordHash: hash("admin123"), role: "admin" } });
  const owner = await db.user.create({ data: { name: "سارة الخالدي", email: "owner@mawidi.jo", phone: "0790000002", passwordHash: hash("owner123"), role: "owner" } });
  const owner2 = await db.user.create({ data: { name: "عمر الشريف", email: "owner2@mawidi.jo", phone: "0790000003", passwordHash: hash("owner123"), role: "owner" } });
  const customer = await db.user.create({ data: { name: "ليان حداد", email: "customer@mawidi.jo", phone: "0790000004", passwordHash: hash("customer123"), role: "customer" } });
  void admin;

  const defs = [
    { slug: "smile-dental", name: "عيادة الابتسامة لطب الأسنان", nameEn: "Smile Dental Clinic", category: "clinic", city: "إربد", address: "شارع الجامعة، مجمع الأطباء", phone: "0791112233", emoji: "🦷", gradient: "from-teal to-emerald-400", depositPercent: 20, ownerId: owner.id,
      description: "طب أسنان تجميلي وعلاجي بأحدث الأجهزة، زراعة وتقويم وتبييض بدون ألم.", descriptionEn: "Cosmetic and restorative dentistry with modern equipment, implants, braces and painless whitening.",
      services: [["كشفية واستشارة", "Checkup & consultation", 30, 15], ["تنظيف وتلميع", "Cleaning & polish", 45, 25], ["تبييض بالليزر", "Laser whitening", 60, 90], ["حشوة تجميلية", "Cosmetic filling", 45, 35], ["زراعة سن", "Dental implant", 90, 350]] as const,
      staff: [["د. سارة الخالدي", "أخصائية تجميل أسنان"], ["د. يوسف النجار", "جراحة وزراعة"], ["د. رنا عودة", "تقويم أسنان"]] as const, open: 540, close: 1080, closedDay: 5 },
    { slug: "king-barber", name: "صالون الملك للحلاقة", nameEn: "King Barbershop", category: "barber", city: "إربد", address: "دوار القبة، شارع الحصن", phone: "0782223344", emoji: "💈", gradient: "from-ink to-coral", depositPercent: 0, ownerId: owner2.id,
      description: "قصات عصرية وحلاقة تقليدية بالمنشفة الساخنة، عناية كاملة باللحية والبشرة.", descriptionEn: "Modern cuts and traditional hot-towel shaves, full beard and skin care.",
      services: [["قص شعر", "Haircut", 30, 7], ["حلاقة لحية", "Beard trim", 20, 5], ["قص + لحية + تنظيف بشرة", "Cut + beard + facial", 60, 15], ["صبغة شعر", "Hair colour", 45, 12]] as const,
      staff: [["أبو فادي", "حلاق رئيسي"], ["كريم سمارة", "حلاق"], ["زيد الهندي", "حلاق"]] as const, open: 600, close: 1320, closedDay: -1 },
    { slug: "glow-salon", name: "صالون جلو للتجميل", nameEn: "Glow Beauty Salon", category: "salon", city: "عمّان", address: "عبدون، شارع سعد بن أبي وقاص", phone: "0793334455", emoji: "💅", gradient: "from-pink-500 to-coral", depositPercent: 30, ownerId: owner.id,
      description: "شعر، مكياج، أظافر وعناية بالبشرة بأيدي خبيرات معتمدات.", descriptionEn: "Hair, makeup, nails and skincare by certified specialists.",
      services: [["قص وتصفيف", "Cut & styling", 60, 20], ["صبغة كاملة", "Full colour", 120, 55], ["مكياج سهرة", "Evening makeup", 60, 40], ["مانيكير وباديكير", "Mani & pedi", 60, 18], ["تنظيف بشرة عميق", "Deep facial", 75, 30]] as const,
      staff: [["نور الدين", "خبيرة شعر"], ["هبة المصري", "مكياج"], ["دينا قاسم", "أظافر وبشرة"]] as const, open: 600, close: 1200, closedDay: 5 },
    { slug: "dar-restaurant", name: "مطعم دار الياسمين", nameEn: "Dar Al Yasmin Restaurant", category: "restaurant", city: "عمّان", address: "جبل عمّان، شارع الرينبو", phone: "0644445566", emoji: "🍽️", gradient: "from-gold to-coral", depositPercent: 0, ownerId: owner2.id,
      description: "مطبخ شامي أصيل في بيت تراثي، احجز طاولتك على التراس أو في القاعة الداخلية.", descriptionEn: "Authentic Levantine kitchen in a heritage house — book the terrace or the hall.",
      services: [["طاولة لشخصين — تراس", "Table for 2 — terrace", 90, 0], ["طاولة لأربعة — تراس", "Table for 4 — terrace", 90, 0], ["طاولة لستة — قاعة", "Table for 6 — hall", 120, 0], ["قاعة خاصة (12 شخص)", "Private room (12 guests)", 180, 50]] as const,
      staff: [["التراس", "منطقة جلوس"], ["القاعة الداخلية", "منطقة جلوس"], ["القاعة الخاصة", "منطقة جلوس"]] as const, open: 720, close: 1380, closedDay: -1 },
    { slug: "move-physio", name: "مركز موف للعلاج الطبيعي", nameEn: "Move Physiotherapy", category: "physio", city: "إربد", address: "شارع بغداد، بجانب مستشفى الأميرة بسمة", phone: "0795556677", emoji: "🏃", gradient: "from-sky-500 to-teal", depositPercent: 0, ownerId: owner.id,
      description: "تأهيل إصابات رياضية وآلام ظهر ورقبة بخطط علاج شخصية.", descriptionEn: "Sports injury rehab and back/neck pain treatment with personal plans.",
      services: [["تقييم أولي", "Initial assessment", 45, 20], ["جلسة علاج طبيعي", "Physio session", 60, 25], ["علاج يدوي", "Manual therapy", 45, 22], ["حجامة علاجية", "Cupping therapy", 30, 15]] as const,
      staff: [["أحمد الزعبي", "أخصائي علاج طبيعي"], ["مريم الشطناوي", "أخصائية تأهيل"]] as const, open: 540, close: 1140, closedDay: 5 },
    { slug: "shine-detailing", name: "شاين للعناية بالسيارات", nameEn: "Shine Auto Detailing", category: "detailing", city: "عمّان", address: "ماركا، شارع الجيش", phone: "0786667788", emoji: "🚗", gradient: "from-violet-600 to-sky-500", depositPercent: 25, ownerId: owner2.id,
      description: "تلميع، نانو سيراميك، وتنظيف داخلي عميق — سيارتك ترجع جديدة.", descriptionEn: "Polishing, nano ceramic and deep interior cleaning — your car, like new.",
      services: [["غسيل خارجي وداخلي", "Exterior & interior wash", 60, 12], ["تلميع كامل", "Full polish", 180, 60], ["نانو سيراميك", "Nano ceramic coating", 300, 180], ["تنظيف فرش عميق", "Deep upholstery clean", 120, 35]] as const,
      staff: [["فريق التلميع", "قسم العناية"], ["فريق النانو", "قسم الحماية"]] as const, open: 540, close: 1200, closedDay: 5 },
  ];

  const guests: Array<[string, string]> = [["محمد العتيبي", "0791234567"], ["ريم السالم", "0787654321"], ["خالد منصور", "0779876543"], ["آية الحوراني", "0795551234"], ["طارق البدري", "0781112223"], ["سلمى النابلسي", "0792223334"]];
  let gi = 0;

  for (const def of defs) {
    const { services, staff, open, close, closedDay, ...biz } = def;
    const business = await db.business.create({ data: biz });
    const svcRows = [];
    for (const [name, nameEn, durationMin, priceJod] of services)
      svcRows.push(await db.service.create({ data: { businessId: business.id, name, nameEn, durationMin, priceJod } }));
    const staffRows = [];
    for (const [name, title] of staff)
      staffRows.push(await db.staff.create({ data: { businessId: business.id, name, title } }));
    for (let day = 0; day < 7; day++)
      await db.workingHours.create({ data: { businessId: business.id, dayOfWeek: day, openMin: open, closeMin: close, closed: day === closedDay } });

    // Bookings: past completed (with reviews), today, upcoming.
    const plan: Array<[number, number, string]> = [
      [-6, 600, "completed"], [-5, 660, "completed"], [-4, 720, "completed"], [-3, 600, "completed"],
      [-2, 780, "completed"], [-1, 660, "completed"], [0, 600, "confirmed"], [0, 780, "pending"],
      [1, 660, "confirmed"], [2, 720, "pending"], [3, 600, "confirmed"],
    ];
    for (const [offset, startMin, status] of plan) {
      const svc = svcRows[Math.floor(Math.random() * Math.min(3, svcRows.length))];
      const st = staffRows[Math.floor(Math.random() * staffRows.length)];
      const [gName, gPhone] = guests[gi++ % guests.length];
      const isCustomer = offset === 1 && def.slug === "smile-dental";
      const booking = await db.booking.create({ data: {
        reference: ref(), businessId: business.id, serviceId: svc.id, staffId: st.id,
        customerId: isCustomer ? customer.id : null,
        guestName: isCustomer ? customer.name : gName, guestPhone: isCustomer ? customer.phone : gPhone,
        date: dstr(offset), startMin, endMin: startMin + svc.durationMin, status,
        paymentStatus: def.depositPercent > 0 ? "deposit_due" : "pay_at_venue",
        totalJod: svc.priceJod, depositJod: Math.round(svc.priceJod * def.depositPercent) / 100,
      }});
      if (status === "completed" && Math.random() > 0.35) {
        await db.review.create({ data: {
          businessId: business.id, bookingId: booking.id, authorName: gName,
          rating: 4 + (Math.random() > 0.5 ? 1 : 0),
          text: ["تجربة ممتازة، التزام كامل بالموعد والخدمة راقية.", "حجز سهل والتعامل رائع، أنصح فيهم.", "المكان نظيف والطاقم محترف، رح أرجع أكيد.", "موعدي كان جاهز بدون انتظار، شكراً موعدي!"][gi % 4],
        }});
      }
    }
  }

  await db.notification.createMany({ data: [
    { userId: customer.id, title: "تم تأكيد حجزك", body: "حجزك في عيادة الابتسامة مؤكد. نراك قريباً!", kind: "booking" },
    { userId: owner.id, title: "حجوزات اليوم", body: "لديك حجوزات جديدة بانتظار التأكيد في لوحة التحكم.", kind: "owner" },
  ]});

  console.log("Seeded Mawidi: 6 businesses, demo users admin/owner/owner2/customer @mawidi.jo");
}
main().finally(() => db.$disconnect());
