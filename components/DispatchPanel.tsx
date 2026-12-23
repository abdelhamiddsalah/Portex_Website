"use client";

import { assignDriver, driversFor, type AdminDriver } from "@/lib/admin";
import type { StoredOrder } from "@/lib/orders";

// قايمة السواقين المتاحين من نفس نوع العربية، وزرار تعيين لكل واحد
export function DispatchPanel({
  order,
  onAssigned,
}: {
  order: StoredOrder;
  onAssigned: (driver: AdminDriver) => void;
}) {
  const drivers = driversFor(order.vehicleName);

  return (
    <div className="overflow-x-auto">
      <table className="stack w-full min-w-[560px] border-collapse">
        <thead>
          <tr>
            {["السواق", "الموقع الحالي", "المسافة للتحميل", "التقييم", ""].map((h, i) => (
              <th key={i} scope="col" className="border-b-2 border-line px-2 py-2 text-start text-xs font-semibold text-muted">
                {h || <span className="sr-only">تعيين</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {drivers.map((d) => (
            <tr key={d.id}>
              <td className="border-b border-line px-2 py-2.5 text-sm font-bold">
                {d.name}
                {d.demoPortal && (
                  <div className="text-xs font-normal text-muted">مربوط ببوابة السواق في المتصفح ده</div>
                )}
              </td>
              <td className="border-b border-line px-2 py-2.5 text-sm">{d.location}</td>
              <td className="border-b border-line px-2 py-2.5 text-sm">{d.distanceKm} كم</td>
              <td className="border-b border-line px-2 py-2.5 text-sm">{d.rating}</td>
              <td className="border-b border-line px-2 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    assignDriver(order.id, d);
                    onAssigned(d);
                  }}
                  className="min-h-10 rounded-[10px] bg-navy px-4 text-sm font-bold text-white hover:bg-[#12385f]"
                >
                  تعيين
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2.5 text-[13px] text-muted">
        بتظهر هنا العربيات المتاحة من نفس نوع الطلب ({order.vehicleName}) فقط.
      </p>
    </div>
  );
}
