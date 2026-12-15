// بيانات الطلبات التجريبية (من غير backend لسه).
// الطلب الجديد بيتحفظ في localStorage وقت التأكيد (على نفس الجهاز)، والباقي أمثلة.
// TODO: استبدل كل ده بنداءات للـ API.

export const STAGES = [
  "تم تأكيد الطلب",
  "تم تعيين السواق",
  "في الطريق للتحميل",
  "تم التحميل",
  "في الطريق للتسليم",
  "تم التسليم",
  "مدفوع",
] as const;

export type StoredOrder = {
  id: string;
  from: string;
  to: string;
  vehicleName: string;
  distanceKm: number;
  desc: string;
  total: number;
  stage?: number; // رقم المرحلة من STAGES (الافتراضي 0)
  cancelled?: boolean;
  date?: string; // نص جاهز للعرض
  driverName?: string; // اسم السواق اللي الأدمن عيّنه
};

const PREFIX = "portex:order:";

export function saveOrder(order: StoredOrder) {
  try {
    localStorage.setItem(PREFIX + order.id, JSON.stringify(order));
  } catch {
    // التخزين مش متاح، مفيش مشكلة
  }
}

export function loadOrder(id: string): StoredOrder | null {
  try {
    const raw = localStorage.getItem(PREFIX + id);
    return raw ? (JSON.parse(raw) as StoredOrder) : null;
  } catch {
    return null;
  }
}

// طلبات أمثلة، نفس اللي في التصميم
export const DEMO_ORDERS: StoredOrder[] = [
  { id: "1048", from: "القاهرة، العبور", to: "طنطا", vehicleName: "جامبو", distanceKm: 95, desc: "شحنة بضائع", total: 2400, stage: 0, date: "اليوم" },
  { id: "1042", from: "القاهرة، العبور", to: "الإسكندرية، برج العرب", vehicleName: "نصف نقل", distanceKm: 220, desc: "40 كرتونة ملابس", total: 3960, stage: 4, date: "اليوم" },
  { id: "1031", from: "القاهرة", to: "العاشر من رمضان", vehicleName: "ربع نقل", distanceKm: 55, desc: "شحنة بضائع", total: 810, stage: 5, date: "3 ديسمبر" },
  { id: "1024", from: "القاهرة", to: "المنصورة", vehicleName: "جامبو", distanceKm: 130, desc: "شحنة بضائع", total: 3200, stage: 5, date: "29 نوفمبر" },
  { id: "1017", from: "القاهرة", to: "الفيوم", vehicleName: "نصف نقل", distanceKm: 100, desc: "شحنة بضائع", total: 1880, cancelled: true, date: "20 نوفمبر" },
  { id: "1009", from: "القاهرة", to: "أسيوط", vehicleName: "ثلاجة", distanceKm: 375, desc: "منتجات مبردة", total: 11230, stage: 5, date: "12 نوفمبر" },
];

export function demoOrder(id: string): StoredOrder {
  return { ...(DEMO_ORDERS.find((o) => o.id === "1042") ?? DEMO_ORDERS[0]), id };
}

export function getOrder(id: string): StoredOrder {
  return loadOrder(id) ?? DEMO_ORDERS.find((o) => o.id === id) ?? demoOrder(id);
}

// الطلبات اللي العميل عملها بنفسه (الأحدث الأول)
export function listMyOrders(): StoredOrder[] {
  const mine: StoredOrder[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) {
        const raw = localStorage.getItem(k);
        if (raw) mine.push(JSON.parse(raw) as StoredOrder);
      }
    }
  } catch {
    // تجاهل
  }
  return mine.sort((a, b) => Number(b.id) - Number(a.id));
}

// طلبات العميل: اللي عملها بنفسه الأول، وبعدها الأمثلة
export function listOrders(): StoredOrder[] {
  const mine = listMyOrders();
  const ids = new Set(mine.map((o) => o.id));
  return [...mine, ...DEMO_ORDERS.filter((o) => !ids.has(o.id))];
}

// السواق بيحدّث مرحلة الطلب (للطلبات اللي العميل عملها في المتصفح ده)
export function updateOrderStage(id: string, stage: number) {
  const o = loadOrder(id);
  if (o) saveOrder({ ...o, stage });
}

// حالة الطلب (الشارة) حسب المرحلة
export function statusOf(stage: number): { label: string; cls: string } {
  if (stage <= 0) return { label: "مؤكد", cls: "bg-blue-100 text-blue-800" };
  if (stage === 1) return { label: "تم تعيين سواق", cls: "bg-blue-100 text-blue-800" };
  if (stage <= 4) return { label: "في الطريق", cls: "bg-amber-100 text-amber-800" };
  if (stage === 5) return { label: "تم التسليم", cls: "bg-green-100 text-green-800" };
  return { label: "مدفوع", cls: "bg-green-100 text-green-800" };
}

export type OrderGroup = "active" | "done" | "cancelled";

export function orderStatus(o: StoredOrder): { label: string; cls: string; group: OrderGroup } {
  if (o.cancelled) return { label: "ملغي", cls: "bg-red-100 text-red-800", group: "cancelled" };
  const stage = o.stage ?? 0;
  return { ...statusOf(stage), group: stage >= 5 ? "done" : "active" };
}
