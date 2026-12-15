// سجل العمليات (للتجربة: بيتحفظ في المتصفح). TODO: الـ backend هو اللي بيسجّل، والسجل للقراءة فقط.

export type AuditEntry = {
  id: string;
  at: string; // ISO
  admin: string;
  action: string;
  target: string;
  before: string;
  after: string;
  reason: string;
};

const KEY = "portex:audit";

// أمثلة من التصميم، بتظهر تحت العمليات الحقيقية
const SEED: AuditEntry[] = [
  { id: "s5", at: "2026-12-07T10:40:00", admin: "أدمن رئيسي", action: "إضافة أدمن", target: "مستخدم جديد", before: "-", after: "الدور: دعم فني", reason: "-" },
  { id: "s4", at: "2026-12-07T09:12:00", admin: "محاسب", action: "صرف مستحقات", target: "أحمد س.", before: "قيد الصرف", after: "9,640 جنيه", reason: "-" },
  { id: "s3", at: "2026-12-06T16:05:00", admin: "مسؤول عمليات", action: "تعيين سواق", target: "طلب #1048", before: "بدون سواق", after: "أحمد س.", reason: "-" },
  { id: "s2", at: "2026-12-06T15:10:00", admin: "مسؤول عمليات", action: "إيقاف سواق", target: "سواق #14", before: "نشط", after: "موقوف", reason: "رخصة منتهية" },
  { id: "s1", at: "2026-12-06T14:32:00", admin: "أدمن رئيسي", action: "تغيير سعر الكيلو", target: "نصف نقل", before: "17.3", after: "18.0", reason: "ارتفاع الوقود" },
];

function currentAdmin(): string {
  try {
    const raw = localStorage.getItem("portex:admin");
    return raw ? (JSON.parse(raw) as { email: string }).email : "أدمن";
  } catch {
    return "أدمن";
  }
}

export function loadAudit(): AuditEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuditEntry[]) : [];
  } catch {
    return [];
  }
}

// العمليات الحقيقية الأول (الأحدث فوق)، وبعدها الأمثلة
export function listAudit(): AuditEntry[] {
  return [...loadAudit(), ...SEED];
}

export function logAction(e: Omit<AuditEntry, "id" | "at" | "admin">) {
  try {
    const entry: AuditEntry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      at: new Date().toISOString(),
      admin: currentAdmin(),
      ...e,
    };
    localStorage.setItem(KEY, JSON.stringify([entry, ...loadAudit()].slice(0, 500)));
  } catch {
    // التخزين مش متاح
  }
}

// تاريخ ووقت بأرقام لاتينية
export function fmtAt(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}
export function fmtTime(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}
