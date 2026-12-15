"use client";

import { useRef } from "react";

// 6 خانات للكود: بتنقل للخانة اللي بعدها، والـ Backspace يرجع، واللصق بيشتغل
export function OtpInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  function setDigit(i: number, v: string) {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = [...value];
    next[i] = d;
    onChange(next);
    if (d && i < 5) boxes.current[i + 1]?.focus();
  }

  function onPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!d) return;
    e.preventDefault();
    onChange(Array.from({ length: 6 }, (_, i) => d[i] ?? ""));
    boxes.current[Math.min(d.length, 5)]?.focus();
  }

  return (
    <div className="flex gap-2" dir="ltr">
      {value.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`الرقم ${i + 1}`}
          onChange={(e) => setDigit(i, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i] && i > 0) boxes.current[i - 1]?.focus();
          }}
          onPaste={onPaste}
          className="h-12 w-full min-w-0 rounded-[10px] border-[1.5px] border-gray-500 bg-white text-center text-xl font-bold"
        />
      ))}
    </div>
  );
}
