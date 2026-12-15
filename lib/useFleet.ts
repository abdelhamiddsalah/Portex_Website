"use client";

import { useCallback, useEffect, useState } from "react";
import { loadFleet, saveFleet, type Fleet } from "@/lib/fleet";

export function useFleet() {
  const [fleet, setFleet] = useState<Fleet | null>(null);

  useEffect(() => {
    setFleet(loadFleet());
  }, []);

  const update = useCallback((fn: (f: Fleet) => Fleet) => {
    setFleet((prev) => {
      if (!prev) return prev;
      const next = fn(prev);
      saveFleet(next);
      return next;
    });
  }, []);

  return { fleet, update };
}
