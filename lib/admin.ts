// بيانات لوحة الأدمن (من غير backend لسه). TODO: استبدلها بنداءات للـ API.
// مهم: حماية الأدمن الحقيقية لازم تكون في الـ backend، الكود ده للتجربة بس.

import { getOrder, orderStatus, saveOrder, type OrderGroup, type StoredOrder } from "@/lib/orders";
import { jobFromOrder, loadDriver, makeOffer, saveDriver } from "@/lib/driver";
import { logAction } from "@/lib/audit";

// ----- تسجيل دخول الأدمن (تجريبي) -----
export type Admin = { email: string };
const ADMIN_KEY = "portex:admin";

export function loadAdmin(): Admin | null {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    return raw ? (JSON.parse(raw) as Admin) : null;
  } catch {
    return null;
  }
}
export function saveAdmin(a: Admin | null) {
  try {
    if (a) localStorage.setItem(ADMIN_KEY, JSON.stringify(a));
    else localStorage.removeItem(ADMIN_KEY);
  } catch {
    // التخزين مش متاح
  }
}

// ----- السواقين (أمثلة) -----
export type AdminDriver = {
  id: string;
  name: string;
  vehicleName: string;
  location: string;
  distanceKm: number;
  rating: number;
  demoPortal?: boolean; // السواق اللي مربوط ببوابة السواق في المتصفح ده
};

export const DEMO_DRIVERS: AdminDriver[] = [
  { id: "d2", name: "أحمد س.", vehicleName: "جامبو", location: "العبور", distanceKm: 8, rating: 4.8 },
  { id: "d3", name: "مصطفى ك.", vehicleName: "جامبو", location: "مدينة نصر", distanceKm: 18, rating: 4.7 },
  { id: "d4", name: "محمود ع.", vehicleName: "نصف نقل", location: "6 أكتوبر", distanceKm: 32, rating: 4.6 },
  { id: "d5", name: "كريم ح.", vehicleName: "نصف نقل", location: "العبور", distanceKm: 10, rating: 4.5 },
  { id: "d6", name: "علي م.", vehicleName: "ربع نقل", location: "شبرا", distanceKm: 14, rating: 4.7 },
  { id: "d7", name: "إبراهيم ص.", vehicleName: "ثلاجة", location: "العاشر من رمضان", distanceKm: 45, rating: 4.9 },
  { id: "d8", name: "سامي ر.", vehicleName: "تريلا", location: "السويس", distanceKm: 120, rating: 4.4 },
];

// السواقين المتاحين من نفس نوع العربية (وأول واحد هو سواق البوابة التجريبية)
export function driversFor(vehicleName: string): AdminDriver[] {
  const portal: AdminDriver = {
    id: "d1",
    name: "سواق البوابة التجريبية",
    vehicleName,
    location: "في الجوار",
    distanceKm: 5,
    rating: 5,
    demoPortal: true,
  };
  return [portal, ...DEMO_DRIVERS.filter((d) => d.vehicleName === vehicleName)];
}

// ----- حالات الطلب عند الأدمن -----
export type AdminGroup = OrderGroup | "unassigned";

export function isUnassigned(o: StoredOrder): boolean {
  return !o.cancelled && !o.driverName && (o.stage ?? 0) === 0;
}

export function adminStatus(o: StoredOrder): { label: string; cls: string; group: AdminGroup } {
  if (isUnassigned(o)) return { label: "بدون سواق", cls: "bg-red-100 text-red-800", group: "unassigned" };
  return orderStatus(o);
}

export function driverLabel(o: StoredOrder): string {
  if (o.driverName) return o.driverName;
  return (o.stage ?? 0) >= 1 && !o.cancelled ? "[اسم السواق]" : "-";
}

// ----- إجراءات الأدمن -----
export function assignDriver(orderId: string, driver: AdminDriver) {
  // TODO: الـ API هو اللي بيعيّن السواق ويبعت له الطلب
  const o = getOrder(orderId);
  saveOrder({ ...o, stage: Math.max(o.stage ?? 0, 1), driverName: driver.name });
  logAction({ action: "تعيين سواق", target: `طلب #${orderId}`, before: o.driverName ?? "بدون سواق", after: driver.name, reason: "-" });
  if (driver.demoPortal) {
    // نبعت الطلب لبوابة السواق التجريبية
    saveDriver({ ...loadDriver(), available: true, offer: makeOffer(jobFromOrder(o)) });
  }
}

export function cancelOrder(orderId: string) {
  // TODO: الإلغاء يتم من الـ API ويتسجّل في سجل العمليات
  saveOrder({ ...getOrder(orderId), cancelled: true });
  logAction({ action: "إلغاء طلب", target: `طلب #${orderId}`, before: "نشط", after: "ملغي", reason: "-" });
}
