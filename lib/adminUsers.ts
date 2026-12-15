// فريق الأدمن والصلاحيات (للتجربة: بيتحفظ في المتصفح). TODO: الـ API.
// مهم: الصلاحيات الفعلية لازم تتطبق في الـ backend. هنا عرض وإدارة بس.

export type AdminRole = "super_admin" | "dispatcher" | "sales" | "support" | "finance";

export const ROLE_LABEL: Record<AdminRole, string> = {
  super_admin: "أدمن رئيسي",
  dispatcher: "مسؤول عمليات",
  sales: "مبيعات",
  support: "دعم فني",
  finance: "محاسب",
};

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  twoFactor: boolean;
  lastLogin: string;
  active: boolean;
};

const SEED: StaffUser[] = [
  { id: "u1", name: "[اسم]", email: "-", role: "super_admin", twoFactor: true, lastLogin: "اليوم 09:10", active: true },
  { id: "u2", name: "[اسم]", email: "-", role: "dispatcher", twoFactor: true, lastLogin: "اليوم 08:40", active: true },
  { id: "u3", name: "[اسم]", email: "-", role: "sales", twoFactor: true, lastLogin: "أمس", active: true },
  { id: "u4", name: "[اسم]", email: "-", role: "support", twoFactor: false, lastLogin: "3 ديسمبر", active: false },
  { id: "u5", name: "[اسم]", email: "-", role: "finance", twoFactor: true, lastLogin: "اليوم 09:30", active: true },
];

// مصفوفة الصلاحيات: مين يقدر يعمل إيه
export const PERMISSIONS: { name: string; roles: AdminRole[] }[] = [
  { name: "تعيين الطلبات", roles: ["super_admin", "dispatcher"] },
  { name: "السواقين والعربيات", roles: ["super_admin", "dispatcher"] },
  { name: "العملاء", roles: ["super_admin", "sales"] },
  { name: "التسعير", roles: ["super_admin"] },
  { name: "المالية والمستحقات", roles: ["super_admin", "finance"] },
  { name: "الشكاوى", roles: ["super_admin", "dispatcher", "support"] },
  { name: "التقارير", roles: ["super_admin", "finance"] },
  { name: "سجل العمليات", roles: ["super_admin"] },
  { name: "إدارة الأدمنز", roles: ["super_admin"] },
];

const KEY = "portex:admin-users";

export function loadUsers(): StaffUser[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StaffUser[]) : SEED;
  } catch {
    return SEED;
  }
}

export function saveUsers(list: StaffUser[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // التخزين مش متاح
  }
}
