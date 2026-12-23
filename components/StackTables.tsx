"use client";

import { useEffect } from "react";

// على الموبايل الجداول اللي عليها class="stack" بتتحول لكروت (الـ CSS في globals.css).
// المكوّن ده بيكتب عنوان العمود على كل خلية (data-label) وبيضيف roles عشان قارئات الشاشة.
const SKIP = new Set(["", "إجراء", "تعيين", "تحميل"]);

export function StackTables() {
  useEffect(() => {
    function label() {
      document.querySelectorAll<HTMLTableElement>("table.stack").forEach((t) => {
        const heads = Array.from(t.querySelectorAll("thead th")).map((h) => (h.textContent ?? "").trim());
        t.setAttribute("role", "table");
        t.querySelectorAll("tr").forEach((tr) => {
          tr.setAttribute("role", "row");
          Array.from(tr.children).forEach((c, i) => {
            if (c.tagName === "TD") {
              c.setAttribute("role", "cell");
              if (!c.hasAttribute("data-label")) {
                const h = heads[i] ?? "";
                c.setAttribute("data-label", SKIP.has(h) ? "" : h);
              }
            } else if (c.tagName === "TH") {
              c.setAttribute("role", "columnheader");
            }
          });
        });
      });
    }
    label();
    const mo = new MutationObserver(label);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  return null;
}
