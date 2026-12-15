// العناوين المحفوظة (من غير backend لسه): بتتحفظ في localStorage على نفس الجهاز.
// TODO: استبدلها بنداءات للـ API.

export type Address = {
  id: string;
  name: string;
  city: string;
  details: string;
  contactName: string;
  contactPhone: string;
  notes: string;
};

const KEY = "portex:addresses";

export function loadAddresses(): Address[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Address[]) : [];
  } catch {
    return [];
  }
}

export function saveAddresses(list: Address[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // التخزين مش متاح
  }
}
