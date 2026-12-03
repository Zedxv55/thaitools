import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { splitHotelStayInvoice } from '../../../utils/travelUtils';

const formatBaht = (n: number) =>
  n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function HotelStayTaxInvoiceSplitTool() {
  const tool = getToolBySlug('hotel-stay-tax-invoice-split')!;
  const [nightlyRate, setNightlyRate] = useState(2500);
  const [nights, setNights] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(2);
  const [serviceCharge, setServiceCharge] = useState(10);
  const [vat, setVat] = useState(7);

  const res = useMemo(
    () =>
      splitHotelStayInvoice({
        nightlyRateBaht: nightlyRate,
        nights,
        rooms,
        guests,
        serviceChargePercent: serviceCharge,
        vatPercent: vat,
      }),
    [nightlyRate, nights, rooms, guests, serviceCharge, vat],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ht-rate" className="block text-sm font-medium mb-1">ราคาห้อง/คืน (++ หรือสุทธิ)</label>
            <input
              id="ht-rate"
              type="number"
              min={0}
              value={nightlyRate}
              onChange={(e) => setNightlyRate(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ht-nights" className="block text-sm font-medium mb-1">จำนวนคืน</label>
            <input
              id="ht-nights"
              type="number"
              min={1}
              value={nights}
              onChange={(e) => setNights(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ht-rooms" className="block text-sm font-medium mb-1">จำนวนห้อง</label>
            <input
              id="ht-rooms"
              type="number"
              min={1}
              value={rooms}
              onChange={(e) => setRooms(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ht-guests" className="block text-sm font-medium mb-1">ผู้เข้าพักหารค่าห้อง (คน)</label>
            <input
              id="ht-guests"
              type="number"
              min={1}
              value={guests}
              onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ht-sc" className="block text-sm font-medium mb-1">Service Charge (%)</label>
            <input
              id="ht-sc"
              type="number"
              min={0}
              value={serviceCharge}
              onChange={(e) => setServiceCharge(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ht-vat" className="block text-sm font-medium mb-1">VAT (%)</label>
            <input
              id="ht-vat"
              type="number"
              min={0}
              value={vat}
              onChange={(e) => setVat(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ResultBox
          title="รายละเอียดบิลโรงแรม (Net Total & Per Guest)"
          copyText={`ค่าห้องพื้นฐาน: ${formatBaht(res.roomSubtotal)} ฿\nService Charge (${serviceCharge}%): ${formatBaht(res.serviceChargeBaht)} ฿\nVAT (${vat}%): ${formatBaht(res.vatBaht)} ฿\nยอดรวมสุทธิ: ${formatBaht(res.grandTotal)} ฿\nหารต่อคน (${guests} คน): ${formatBaht(res.perGuestTotal)} ฿`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ค่าห้องพักพื้นฐาน</p>
              <p className="font-semibold">{formatBaht(res.roomSubtotal)} ฿</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">Service Charge ({serviceCharge}%)</p>
              <p className="font-semibold">{formatBaht(res.serviceChargeBaht)} ฿</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ภาษีมูลค่าเพิ่ม ({vat}%)</p>
              <p className="font-semibold">{formatBaht(res.vatBaht)} ฿</p>
            </div>
            <div className="rounded-lg bg-teal-50 dark:bg-teal-950/50 p-3 border border-teal-200 dark:border-teal-800">
              <p className="text-xs text-teal-700 dark:text-teal-300">ยอดรวมจ่ายจริง (Net)</p>
              <p className="text-lg font-bold text-teal-800 dark:text-teal-200">{formatBaht(res.grandTotal)} ฿</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">เฉลี่ยต่อคืน (สุทธิ)</p>
              <p className="font-bold">{formatBaht(res.perNightTotal)} ฿</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">หารต่อคน ({guests} คน)</p>
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{formatBaht(res.perGuestTotal)} ฿</p>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
