"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadAdmin, saveAdmin, type Admin } from "@/lib/admin";

// بيحمّل الأدمن المسجّل، ولو مفيش بيحوّل لصفحة الدخول (للتجربة بس، الحماية الحقيقية في الـ backend)
export function useAdmin() {
  const router = useRouter();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const a = loadAdmin();
    setAdmin(a);
    setReady(true);
    if (!a) router.replace("/admin/login");
  }, [router]);

  const logout = useCallback(() => {
    saveAdmin(null);
    router.push("/admin/login");
  }, [router]);

  return { admin, ready, logout };
}
