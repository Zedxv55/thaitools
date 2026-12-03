import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { formatSqlQuery } from '../../../utils/devUtils';

export default function SqlFormatterTool() {
  const tool = getToolBySlug('sql-formatter')!;
  const [sql, setSql] = useState(
    'select u.id, u.full_name, o.total_amount from users u inner join orders o on u.id = o.user_id where u.status = "active" and o.total_amount > 500 group by u.id order by o.total_amount desc limit 20;',
  );

  const formatted = useMemo(() => formatSqlQuery(sql), [sql]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="sql-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            โค้ด SQL ที่ต้องการจัดระเบียบ (SELECT, JOIN, WHERE, GROUP BY, ORDER BY)
          </label>
          <textarea
            id="sql-input"
            rows={6}
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            placeholder="วางคำสั่ง SQL ที่นี่..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-sm focus:outline-2 focus:outline-teal-600"
          />
        </div>

        <ResultBox title="โค้ด SQL ที่จัดรูปแบบแล้ว" value={formatted} mono />
      </div>
    </ToolLayout>
  );
}
