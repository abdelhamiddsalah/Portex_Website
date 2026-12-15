// مستحقات السواقين (للتجربة: بتتحفظ في المتصفح). TODO: الـ API.
import { loadDriver, saveDriver } from "@/lib/driver";

export type Payout = {
  id: string;
  driverName: string;
  trips: number;
  amount: number;
  due: string;
  paid: boolean;
};

const KEY = "portex:payouts";

const SEED: Payout[] = [
  { id: "p1", driverName: "أحمد س.", trips: 4, amount: 9640, due: "خلال 48 ساعة من التسليم", paid: false },
  { id: "p2", driverName: "مصطفى ك.", trips: 1, amount: 2720, due: "اليوم", paid: false },
  { id: "p3", driverName: "محمود ع.", trips: 1, amount: 480, due: "بكرة", paid: false },
];

function loadStored(): Payout[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Payout[]) : SEED;
  } catch {
    return SEED;
  }
}

function saveStored(list: Payout[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // التخزين مش متاح
  }
}

// مستحقات سواق البوابة التجريبية بتتحسب من رحلاته اللي لسه ما اتصرفتش
export function listPayouts(): Payout[] {
  const unpaid = loadDriver().history.filter((h) => !h.paid);
  const demo: Payout[] = unpaid.length
    ? [{
        id: "demo",
        driverName: "سواق البوابة التجريبية",
        trips: unpaid.length,
        amount: unpaid.reduce((s, h) => s + h.job.pay, 0),
        due: "خلال 48 ساعة من التسليم",
        paid: false,
      }]
    : [];
  return [...demo, ...loadStored()];
}

export function payPayout(id: string) {
  // TODO: الصرف الفعلي عن طريق الـ API، ويتسجّل في سجل العمليات
  if (id === "demo") {
    const d = loadDriver();
    saveDriver({ ...d, history: d.history.map((h) => ({ ...h, paid: true })) });
    return;
  }
  saveStored(loadStored().map((p) => (p.id === id ? { ...p, paid: true } : p)));
}
