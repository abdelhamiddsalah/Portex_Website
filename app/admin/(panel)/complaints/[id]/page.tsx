import { Suspense } from "react";
import { ComplaintView } from "./complaint-view";

export default function AdminComplaintPage() {
  return (
    <Suspense fallback={<p className="text-muted">جاري تحميل الشكوى...</p>}>
      <ComplaintView />
    </Suspense>
  );
}
