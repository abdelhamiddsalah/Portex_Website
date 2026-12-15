"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_DRIVER, loadDriver, saveDriver, type DriverState } from "@/lib/driver";

// بيحمّل حالة السواق من localStorage، ولو مش مسجّل دخول بيحوّله لصفحة الدخول
export function useDriver(requireLogin = true) {
  const router = useRouter();
  const [state, setState] = useState<DriverState>(DEFAULT_DRIVER);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const s = loadDriver();
    setState(s);
    setReady(true);
    if (requireLogin && !s.phone) router.replace("/driver/login");
  }, [requireLogin, router]);

  // تحديث لحظي لما الأدمن يبعت طلب من تبويب تاني
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === "portex:driver") setState(loadDriver());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((fn: (s: DriverState) => DriverState) => {
    setState((prev) => {
      const next = fn(prev);
      saveDriver(next);
      return next;
    });
  }, []);

  return { state, update, ready };
}
