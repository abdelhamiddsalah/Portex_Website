// الشكاوى (للتجربة: بتتحفظ في المتصفح). TODO: الـ API.
import { loadProfile } from "@/lib/profile";

export type ComplaintStatus = "open" | "review" | "resolved";
export type DecisionAction = "none" | "compensate" | "deduct" | "warn";

export type ComplaintNote = { by: string; text: string; at: string };

export type Complaint = {
  id: string;
  orderId: string;
  customer: string;
  type: string;
  text: string;
  status: ComplaintStatus;
  at: string; // ISO
  notes: ComplaintNote[];
  decision?: { action: DecisionAction; amount: number };
};

export const COMPLAINT_TYPES = ["تأخير", "تلف في البضاعة", "سلوك السواق", "أخرى"];

export const STATUS_LABEL: Record<ComplaintStatus, { label: string; tone: "red" | "amber" | "green" }> = {
  open: { label: "مفتوحة", tone: "red" },
  review: { label: "قيد المراجعة", tone: "amber" },
  resolved: { label: "تم الحل", tone: "green" },
};

export const ACTION_LABEL: Record<DecisionAction, string> = {
  none: "لا إجراء",
  compensate: "تعويض للعميل",
  deduct: "خصم من مستحقات السواق",
  warn: "تنبيه السواق فقط",
};

const KEY = "portex:complaints";

const SEED: Complaint[] = [
  {
    id: "C-017", orderId: "1031", customer: "شركة توزيع أغذية", type: "تأخير",
    text: "الشحنة وصلت متأخرة عن الميعاد.", status: "open", at: "2026-12-06T14:20:00",
    notes: [{ by: "مسؤول عمليات", text: "تم التواصل مع السواق، والتأخير بسبب زحمة على الطريق.", at: "2026-12-06T14:45:00" }],
  },
  {
    id: "C-016", orderId: "1024", customer: "محل ملابس · العتبة", type: "تلف في البضاعة",
    text: "فيه كراتين وصلت متضررة.", status: "review", at: "2026-12-05T11:10:00", notes: [],
  },
  {
    id: "C-015", orderId: "1009", customer: "مصنع بلاستيك · العاشر", type: "سلوك السواق",
    text: "[نص الشكوى]", status: "resolved", at: "2026-12-03T09:30:00", notes: [],
    decision: { action: "warn", amount: 0 },
  },
];

export function listComplaints(): Complaint[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Complaint[]) : SEED;
  } catch {
    return SEED;
  }
}

function saveAll(list: Complaint[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // التخزين مش متاح
  }
}

export function getComplaint(id: string): Complaint | null {
  return listComplaints().find((c) => c.id === id) ?? null;
}

export function saveComplaint(c: Complaint) {
  saveAll(listComplaints().map((x) => (x.id === c.id ? c : x)));
}

// العميل بيفتح شكوى من صفحة التتبع
export function createComplaint(orderId: string, type: string, text: string): Complaint {
  const list = listComplaints();
  const next = Math.max(0, ...list.map((c) => Number(c.id.replace(/\D/g, "")))) + 1;
  const c: Complaint = {
    id: `C-${String(next).padStart(3, "0")}`,
    orderId,
    customer: loadProfile()?.name || "عميل",
    type,
    text,
    status: "open",
    at: new Date().toISOString(),
    notes: [],
  };
  saveAll([c, ...list]);
  return c;
}
