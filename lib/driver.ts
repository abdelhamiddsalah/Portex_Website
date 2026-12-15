// بيانات بوابة السواق (من غير backend لسه): بتتحفظ في localStorage على نفس الجهاز.
// TODO: استبدلها بنداءات للـ API.

import { listMyOrders, type StoredOrder } from "@/lib/orders";
import { loadSettings } from "@/lib/pricing";

export type Job = {
  orderId: string;
  from: string;
  to: string;
  vehicleName: string;
  distanceKm: number;
  desc: string;
  pickup: string;
  pay: number; // أجر السواق (جنيه)
};

export type DriverState = {
  phone: string; // فاضي = مش مسجّل دخول
  available: boolean;
  offer: { job: Job; expiresAt: number } | null;
  trip: { job: Job; stage: number } | null; // stage = نفس أرقام STAGES في lib/orders
  history: { job: Job; paid: boolean }[];
};

export const OFFER_SECONDS = 300; // مهلة الرد على الطلب (5 دقايق)

// مراحل الرحلة اللي السواق بيحرّكها
export const TRIP_LABEL: Record<number, string> = {
  2: "في الطريق للتحميل",
  3: "تم التحميل",
  4: "في الطريق للتسليم",
};
export const TRIP_ACTION: Record<number, string> = {
  2: "تم التحميل",
  3: "ابدأ التوصيل",
  4: "تم التسليم",
};

const SEED_HISTORY: DriverState["history"] = [
  { job: { orderId: "1031", from: "القاهرة", to: "العاشر من رمضان", vehicleName: "ربع نقل", distanceKm: 55, desc: "شحنة بضائع", pickup: "3 ديسمبر", pay: 689 }, paid: true },
  { job: { orderId: "1024", from: "القاهرة", to: "المنصورة", vehicleName: "جامبو", distanceKm: 130, desc: "شحنة بضائع", pickup: "29 نوفمبر", pay: 2720 }, paid: true },
];

export const DEFAULT_DRIVER: DriverState = {
  phone: "",
  available: false,
  offer: null,
  trip: null,
  history: SEED_HISTORY,
};

const KEY = "portex:driver";

export function loadDriver(): DriverState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULT_DRIVER, ...(JSON.parse(raw) as Partial<DriverState>) } : DEFAULT_DRIVER;
  } catch {
    return DEFAULT_DRIVER;
  }
}

export function saveDriver(state: DriverState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // التخزين مش متاح
  }
}

// ----- طلب تجريبي (للعرض بس) -----
// لو عملت طلب كعميل في نفس المتصفح بياخده السواق، وإلا بيظهر طلب مثال.
// TODO: الأجر الحقيقي هيجي من الـ backend. النسبة هنا للتجربة بس.

const DEMO_JOB: Job = {
  orderId: "1048",
  from: "القاهرة، العبور",
  to: "طنطا",
  vehicleName: "جامبو",
  distanceKm: 95,
  desc: "شحنة بضائع",
  pickup: "اليوم 4:30 م",
  pay: 2040,
};

export function jobFromOrder(o: StoredOrder): Job {
  return {
    orderId: o.id,
    from: o.from,
    to: o.to,
    vehicleName: o.vehicleName,
    distanceKm: o.distanceKm,
    desc: o.desc,
    pickup: "حسب الطلب",
    pay: Math.round((o.total * (loadSettings().driverShare / 100)) / 10) * 10,
  };
}

export function makeOffer(job: Job): { job: Job; expiresAt: number } {
  return { job, expiresAt: Date.now() + OFFER_SECONDS * 1000 };
}

export function makeDemoOffer(): { job: Job; expiresAt: number } {
  const mine = listMyOrders().find((o) => !o.cancelled && (o.stage ?? 0) === 0);
  return makeOffer(mine ? jobFromOrder(mine) : DEMO_JOB);
}
