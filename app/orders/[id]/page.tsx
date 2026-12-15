import { Suspense } from "react";
import { TrackingView } from "./tracking-view";

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-surface p-10 text-muted">جاري تحميل الطلب...</main>
      }
    >
      <TrackingView />
    </Suspense>
  );
}
