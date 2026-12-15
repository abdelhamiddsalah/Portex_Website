// السواقين والعربيات والعملاء (من غير backend لسه): بيتحفظوا في localStorage على نفس الجهاز.
// TODO: استبدلها بنداءات للـ API.

export type Tone = "green" | "amber" | "red" | "blue" | "gray";
export type Ownership = "company" | "external";
export type AccountStatus = "active" | "suspended" | "disabled";
export type Availability = "available" | "on_trip" | "offline";
export type VehicleStatus = "ready" | "on_trip" | "maintenance";
export type TrustLevel = "new" | "trusted" | "corporate";
export type CustomerStatus = "active" | "suspended" | "blocked";

export type FleetDriver = {
  id: string;
  name: string;
  phone: string;
  nationalId: string;
  licenseNumber: string;
  licenseExpiry: string; // YYYY-MM-DD
  vehicleId: string; // فاضي = من غير عربية
  ownership: Ownership;
  accountStatus: AccountStatus;
  availability: Availability;
};

export type FleetVehicle = {
  id: string;
  plate: string;
  type: string; // نفس أسماء lib/pricing
  ownership: Ownership;
  licenseExpiry: string;
  status: VehicleStatus;
};

export type FleetCustomer = {
  id: string;
  name: string;
  kind: "individual" | "company";
  trust: TrustLevel;
  creditLimit: number;
  orders: number;
  status: CustomerStatus;
};

export type Fleet = {
  drivers: FleetDriver[];
  vehicles: FleetVehicle[];
  customers: FleetCustomer[];
};

type Label = { label: string; tone: Tone };

export const OWNERSHIP_LABEL: Record<Ownership, string> = { company: "شركة", external: "خارجي" };
export const ACCOUNT_LABEL: Record<AccountStatus, Label> = {
  active: { label: "نشط", tone: "green" },
  suspended: { label: "موقوف مؤقتًا", tone: "amber" },
  disabled: { label: "مفصول", tone: "red" },
};
export const AVAIL_LABEL: Record<Availability, Label> = {
  available: { label: "متاح", tone: "green" },
  on_trip: { label: "في رحلة", tone: "amber" },
  offline: { label: "غير متصل", tone: "gray" },
};
export const VEHICLE_STATUS_LABEL: Record<VehicleStatus, Label> = {
  ready: { label: "جاهزة", tone: "green" },
  on_trip: { label: "في رحلة", tone: "amber" },
  maintenance: { label: "صيانة", tone: "red" },
};
export const TRUST_LABEL: Record<TrustLevel, Label> = {
  new: { label: "جديد", tone: "gray" },
  trusted: { label: "موثوق", tone: "green" },
  corporate: { label: "معتمدة", tone: "blue" },
};
export const CUSTOMER_STATUS_LABEL: Record<CustomerStatus, Label> = {
  active: { label: "نشط", tone: "green" },
  suspended: { label: "موقوف مؤقتًا", tone: "amber" },
  blocked: { label: "محظور", tone: "red" },
};

const SEED: Fleet = {
  drivers: [
    { id: "dr1", name: "أحمد س.", phone: "1000000001", nationalId: "29000000000001", licenseNumber: "L-1001", licenseExpiry: "2027-03-15", vehicleId: "v1", ownership: "company", accountStatus: "active", availability: "available" },
    { id: "dr2", name: "مصطفى ك.", phone: "1000000002", nationalId: "29000000000002", licenseNumber: "L-1002", licenseExpiry: "2026-12-27", vehicleId: "v2", ownership: "external", accountStatus: "active", availability: "on_trip" },
    { id: "dr3", name: "محمود ع.", phone: "1000000003", nationalId: "29000000000003", licenseNumber: "L-1003", licenseExpiry: "2028-01-10", vehicleId: "v3", ownership: "company", accountStatus: "suspended", availability: "offline" },
    { id: "dr4", name: "[سواق سابق]", phone: "1000000004", nationalId: "29000000000004", licenseNumber: "L-1004", licenseExpiry: "", vehicleId: "", ownership: "external", accountStatus: "disabled", availability: "offline" },
  ],
  vehicles: [
    { id: "v1", plate: "أ ب ج 1234", type: "جامبو", ownership: "company", licenseExpiry: "2027-08-20", status: "ready" },
    { id: "v2", plate: "د هـ و 5678", type: "جامبو", ownership: "external", licenseExpiry: "2027-03-05", status: "on_trip" },
    { id: "v3", plate: "ز ح ط 9012", type: "نصف نقل", ownership: "company", licenseExpiry: "2027-06-18", status: "maintenance" },
    { id: "v4", plate: "ي ك ل 3456", type: "ثلاجة", ownership: "company", licenseExpiry: "2026-12-30", status: "ready" },
  ],
  customers: [
    { id: "c1", name: "محل ملابس · العتبة", kind: "individual", trust: "new", creditLimit: 0, orders: 3, status: "active" },
    { id: "c2", name: "شركة توزيع أغذية", kind: "company", trust: "corporate", creditLimit: 50000, orders: 41, status: "active" },
    { id: "c3", name: "مصنع بلاستيك · العاشر", kind: "company", trust: "trusted", creditLimit: 15000, orders: 12, status: "active" },
    { id: "c4", name: "متجر أونلاين", kind: "individual", trust: "trusted", creditLimit: 0, orders: 8, status: "suspended" },
  ],
};

const KEY = "portex:fleet";

export function loadFleet(): Fleet {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...SEED, ...(JSON.parse(raw) as Partial<Fleet>) } : SEED;
  } catch {
    return SEED;
  }
}

export function saveFleet(f: Fleet) {
  try {
    localStorage.setItem(KEY, JSON.stringify(f));
  } catch {
    // التخزين مش متاح
  }
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ----- تواريخ الرخص -----
export const fmtDate = (d: string) => (d ? d.split("-").reverse().join("/") : "-");

// عدد الأيام لحد التاريخ (سالب = منتهي)، أو null لو مفيش تاريخ
export function daysUntil(d: string): number | null {
  if (!d) return null;
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
}

export function expiryTone(d: string): { text: string; tone: Tone } | null {
  const n = daysUntil(d);
  if (n === null) return null;
  if (n < 0) return { text: "منتهية", tone: "red" };
  if (n <= 30) return { text: "قريبة", tone: "amber" };
  return null;
}
