import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ToolLayout } from '../../../components/shared';
import { calculateSubnetCidr } from '../../../utils/devUtils';

export default function SubnetCidrCalculatorTool() {
  const tool = getToolBySlug('subnet-cidr-calculator')!;
  const [ip, setIp] = useState('192.168.1.10');
  const [prefix, setPrefix] = useState(24);

  const { info, error } = useMemo(() => {
    try {
      return { info: calculateSubnetCidr(ip, prefix), error: null };
    } catch (err) {
      return {
        info: null,
        error: err instanceof Error ? err.message : 'ค่า IP หรือ CIDR ไม่ถูกต้อง',
      };
    }
  }, [ip, prefix]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-4">
          <div>
            <label htmlFor="cidr-ip" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              IPv4 Address
            </label>
            <input
              id="cidr-ip"
              type="text"
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              placeholder="192.168.1.0"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono-code text-sm"
            />
          </div>
          <div>
            <label htmlFor="cidr-prefix" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              CIDR Prefix (/{prefix})
            </label>
            <select
              id="cidr-prefix"
              value={prefix}
              onChange={(e) => setPrefix(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono-code text-sm"
            >
              {Array.from({ length: 33 }, (_, i) => 32 - i).map((p) => (
                <option key={p} value={p}>
                  /{p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ErrorBox message={error} />

        {info && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {[
              { label: 'CIDR Network', value: info.cidrNotation },
              { label: 'Subnet Mask', value: info.subnetMask },
              { label: 'Wildcard Mask', value: info.wildcardMask },
              { label: 'Network Address', value: info.networkAddress },
              { label: 'Broadcast Address', value: info.broadcastAddress },
              { label: 'ช่วง Host IP ที่ใช้ได้', value: `${info.firstUsableHost} – ${info.lastUsableHost}` },
              { label: 'จำนวน IP ทั้งหมด', value: info.totalHosts.toLocaleString('th-TH') },
              { label: 'จำนวน Host ที่ใช้ได้จริง', value: info.usableHosts.toLocaleString('th-TH') },
              { label: 'คลาส IP', value: info.ipClass },
            ].map((row) => (
              <div
                key={row.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{row.label}</p>
                <p className="mt-1 font-mono-code text-sm font-semibold text-slate-900 dark:text-white break-all">
                  {row.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
