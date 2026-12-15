import { Suspense } from "react";
import { OrderView } from "./order-view";

export default function AdminOrderPage() {
  return (
    <Suspense fallback={<p className="text-muted">جاري تحميل الطلب...</p>}>
      <OrderView />
    </Suspense>
  );
}
