"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "ar" | "en";
const dict = {
  ar: {
    brand: "موعدي", tagline: "احجز موعدك بثواني", home: "الرئيسية", businesses: "المنشآت", myBookings: "حجوزاتي",
    dashboard: "لوحة التحكم", admin: "الإدارة", login: "تسجيل الدخول", register: "حساب جديد", logout: "خروج",
    lookup: "تتبع حجز", book: "احجز الآن", search: "ابحث عن عيادة، صالون، مطعم…", all: "الكل",
    clinic: "عيادات", barber: "حلاقة", salon: "تجميل", restaurant: "مطاعم", physio: "علاج طبيعي", detailing: "عناية سيارات",
    jod: "د.أ", min: "دقيقة", reviews: "تقييم", services: "الخدمات", staff: "الفريق", hours: "ساعات العمل",
    closed: "مغلق", chooseService: "اختر الخدمة", chooseStaff: "اختر المختص", anyStaff: "أي مختص متاح",
    chooseDate: "اختر اليوم", chooseTime: "اختر الوقت", noSlots: "لا توجد مواعيد متاحة هذا اليوم",
    yourName: "الاسم الكامل", yourPhone: "رقم الهاتف", confirm: "تأكيد الحجز", total: "المجموع",
    deposit: "عربون مستحق", payAtVenue: "الدفع عند الحضور", bookingDone: "تم استلام حجزك!",
    reference: "رقم الحجز", pending: "بانتظار التأكيد", confirmed: "مؤكد", cancelled: "ملغي",
    completed: "مكتمل", no_show: "لم يحضر", cancel: "إلغاء", reschedule: "تغيير الموعد",
    heroTitle: "موعدك الجاي، بدون مكالمات وبدون انتظار", heroSub: "احجز في أفضل العيادات والصالونات والمطاعم في إربد وعمّان — اختر الخدمة والوقت، وخلاص.",
    howTitle: "كيف يعمل موعدي؟", step1: "ابحث واختر المنشأة", step2: "اختر الخدمة والوقت المناسب", step3: "احضر في موعدك، بدون انتظار",
    forBusiness: "عندك منشأة؟", forBusinessSub: "استقبل الحجوزات على مدار الساعة، نظّم فريقك ومواعيدك، وتابع إيراداتك من لوحة واحدة.",
    notifications: "الإشعارات", today: "اليوم", upcoming: "القادمة", past: "السابقة",
  },
  en: {
    brand: "Mawidi", tagline: "Book in seconds", home: "Home", businesses: "Businesses", myBookings: "My bookings",
    dashboard: "Dashboard", admin: "Admin", login: "Log in", register: "Sign up", logout: "Log out",
    lookup: "Track booking", book: "Book now", search: "Search clinics, salons, restaurants…", all: "All",
    clinic: "Clinics", barber: "Barbers", salon: "Beauty", restaurant: "Restaurants", physio: "Physio", detailing: "Car care",
    jod: "JOD", min: "min", reviews: "reviews", services: "Services", staff: "Team", hours: "Working hours",
    closed: "Closed", chooseService: "Choose a service", chooseStaff: "Choose a specialist", anyStaff: "Any available",
    chooseDate: "Pick a day", chooseTime: "Pick a time", noSlots: "No available slots this day",
    yourName: "Full name", yourPhone: "Phone number", confirm: "Confirm booking", total: "Total",
    deposit: "Deposit due", payAtVenue: "Pay at venue", bookingDone: "Booking received!",
    reference: "Booking reference", pending: "Pending confirmation", confirmed: "Confirmed", cancelled: "Cancelled",
    completed: "Completed", no_show: "No-show", cancel: "Cancel", reschedule: "Reschedule",
    heroTitle: "Your next appointment, no calls, no waiting", heroSub: "Book top clinics, salons and restaurants in Irbid and Amman — pick a service and a time, done.",
    howTitle: "How Mawidi works", step1: "Find a business", step2: "Pick service & time", step3: "Show up on time, skip the wait",
    forBusiness: "Own a business?", forBusinessSub: "Take bookings around the clock, organise your team and schedule, and track revenue from one dashboard.",
    notifications: "Notifications", today: "Today", upcoming: "Upcoming", past: "Past",
  },
} as const;
export type DictKey = keyof typeof dict.ar;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: DictKey) => string }>({ lang: "ar", setLang: () => {}, t: (k) => dict.ar[k] });
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  useEffect(() => {
    const saved = localStorage.getItem("mawidi-lang") as Lang | null;
    if (saved) setLangState(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("mawidi-lang", lang);
  }, [lang]);
  return <Ctx.Provider value={{ lang, setLang: setLangState, t: (k) => dict[lang][k] }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
