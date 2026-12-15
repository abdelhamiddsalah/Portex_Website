// رقم موبايل مصري بدون صفحة البداية: 10 / 11 / 12 / 15 ثم 8 أرقام
export function normalizeEgyptianMobile(raw: string): string {
  let n = raw.replace(/\D/g, "");
  if (n.startsWith("20") && n.length === 12) n = n.slice(2);
  return n.replace(/^0/, "");
}

export function isEgyptianMobile(raw: string): boolean {
  return /^1[0125]\d{8}$/.test(normalizeEgyptianMobile(raw));
}
