// أسعار تجريبية للعميل، مطابقة لملف Excel (Portex_Pricing_Calculator).
// ملحوظة: تكلفة التشغيل والهامش بيفضلوا في الـ backend وملف Excel،
// ومش بنحطهم في كود المتصفح. الأرقام دي هتيجي بعدين من الـ API / لوحة الأدمن.

export type VehicleId = "quarter" | "half" | "jumbo" | "fridge" | "trailer";

export type Vehicle = {
  id: VehicleId;
  name: string;
  desc: string;
  openFee: number; // سعر الفتح (جنيه)
  ratePerKm: number; // سعر الكيلو للعميل (جنيه)
  minFare: number; // الحد الأدنى للرحلة (جنيه)
};

export const VEHICLES: Vehicle[] = [
  { id: "quarter", name: "ربع نقل", desc: "شحنات صغيرة", openFee: 100, ratePerKm: 12.8, minFare: 250 },
  { id: "half", name: "نصف نقل", desc: "تجار الجملة", openFee: 150, ratePerKm: 17.3, minFare: 350 },
  { id: "jumbo", name: "جامبو", desc: "حمولات متوسطة", openFee: 200, ratePerKm: 23.1, minFare: 500 },
  { id: "fridge", name: "ثلاجة", desc: "أغذية ومبردات", openFee: 250, ratePerKm: 29.3, minFare: 700 },
  { id: "trailer", name: "تريلا", desc: "حمولات ثقيلة", openFee: 400, ratePerKm: 44.0, minFare: 1500 },
];

// ----- تعديلات الأدمن على الأسعار (للتجربة: بتتحفظ في المتصفح) -----
// TODO: الأسعار الحقيقية بتيجي من الـ API ومحدش غير الأدمن الرئيسي يعدّلها.
export type RateOverride = { openFee: number; ratePerKm: number; minFare: number };
const RATES_KEY = "portex:rates";

export function loadRateOverrides(): Partial<Record<VehicleId, RateOverride>> {
  try {
    const raw = localStorage.getItem(RATES_KEY);
    return raw ? (JSON.parse(raw) as Partial<Record<VehicleId, RateOverride>>) : {};
  } catch {
    return {};
  }
}

export function saveRateOverrides(o: Partial<Record<VehicleId, RateOverride>>) {
  try {
    if (Object.keys(o).length === 0) localStorage.removeItem(RATES_KEY);
    else localStorage.setItem(RATES_KEY, JSON.stringify(o));
  } catch {
    // التخزين مش متاح
  }
}

export function getVehicles(): Vehicle[] {
  const o = loadRateOverrides();
  return VEHICLES.map((v) => (o[v.id] ? { ...v, ...o[v.id] } : v));
}

// ----- الإعدادات العامة للتسعير (أدمن) -----
export type PriceSettings = {
  fuelPrice: number; // سعر السولار (جنيه/لتر)
  emptyReturn: number; // عامل الرجوع الفاضي R
  margin: number; // هامش الربح المستهدف %
  driverShare: number; // نسبة السواق من سعر النقل %
};
export const DEFAULT_SETTINGS: PriceSettings = { fuelPrice: 20.5, emptyReturn: 1.8, margin: 15, driverShare: 85 };
const SETTINGS_KEY = "portex:price-settings";

export function loadSettings(): PriceSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<PriceSettings>) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: PriceSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // التخزين مش متاح
  }
}

export const ROUND_STEP = 10; // التقريب لأقرب 10 جنيه
export const WORKER_FEE = 150; // أجر عامل التحميل (افتراض)
export const INSURANCE_RATE = 0.003; // نسبة التأمين من قيمة البضاعة (افتراض)

export type QuoteInput = {
  vehicleId: VehicleId;
  distanceKm: number;
  workers: number;
  declaredValue: number;
};

export type Quote = {
  vehicle: Vehicle;
  openFee: number;
  distanceCost: number;
  transport: number; // سعر النقل بعد التقريب (فتح + مسافة)
  workers: number;
  insurance: number;
  total: number;
};

// سعر الرحلة = max(حد أدنى, فتح + مسافة × سعر الكيلو) + خدمات إضافية
export function calcQuote(input: QuoteInput): Quote | null {
  const vehicle = getVehicles().find((v) => v.id === input.vehicleId);
  if (!vehicle || !(input.distanceKm > 0)) return null;

  const raw = Math.max(
    vehicle.minFare,
    vehicle.openFee + input.distanceKm * vehicle.ratePerKm,
  );
  const transport = Math.round(raw / ROUND_STEP) * ROUND_STEP;
  const workers = Math.max(0, Math.round(input.workers)) * WORKER_FEE;
  const insurance =
    input.declaredValue > 0 ? Math.round(input.declaredValue * INSURANCE_RATE) : 0;

  return {
    vehicle,
    openFee: vehicle.openFee,
    distanceCost: Math.max(0, transport - vehicle.openFee),
    transport,
    workers,
    insurance,
    total: transport + workers + insurance,
  };
}

export function formatEGP(n: number): string {
  return `${n.toLocaleString("en-US")} جنيه`;
}
