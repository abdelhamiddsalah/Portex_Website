// بيانات العميل (من غير backend لسه): بتتحفظ في localStorage على نفس الجهاز.
// TODO: استبدلها بنداءات للـ API.

export type Profile = {
  phone: string; // من غير +20 ولا صفر البداية
  name: string;
  email: string;
  activity: string;
  company: string;
  taxNumber: string;
  commercialRegister: string;
  notify: { whatsapp: boolean; sms: boolean; email: boolean };
};

export const EMPTY_PROFILE: Profile = {
  phone: "",
  name: "",
  email: "",
  activity: "تاجر جملة",
  company: "",
  taxNumber: "",
  commercialRegister: "",
  notify: { whatsapp: true, sms: true, email: false },
};

const KEY = "portex:profile";

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Profile>;
    return { ...EMPTY_PROFILE, ...p, notify: { ...EMPTY_PROFILE.notify, ...p.notify } };
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // التخزين مش متاح
  }
}
