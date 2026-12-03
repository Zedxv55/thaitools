import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { jsonToTypeScriptInterfaces } from '../../../utils/devUtils';

const SAMPLE_JSON = `{
  "id": 101,
  "title": "ThaiTools API",
  "isFree": true,
  "tags": ["seo", "dev", "thai"],
  "author": {
    "name": "Somchai",
    "email": "zeetosit@gmail.com"
  }
}`;

export default function JsonToTypescriptTool() {
  const tool = getToolBySlug('json-to-typescript')!;
  const [rootName, setRootName] = useState('ApiResponse');
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);

  const { output, error } = useMemo(() => {
    if (!jsonInput.trim()) return { output: '', error: null };
    try {
      return { output: jsonToTypeScriptInterfaces(jsonInput, rootName.trim() || 'RootObject'), error: null };
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? `JSON ไม่ถูกต้อง: ${err.message}` : 'ไม่สามารถแปลง JSON เป็น TypeScript ได้',
      };
    }
  }, [jsonInput, rootName]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="max-w-xs">
          <label htmlFor="ts-root-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            ชื่อ Root Interface
          </label>
          <input
            id="ts-root-name"
            type="text"
            value={rootName}
            onChange={(e) => setRootName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono-code text-sm"
          />
        </div>

        <ErrorBox message={error} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="json-ts-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              JSON ตัวอย่าง
            </label>
            <textarea
              id="json-ts-input"
              rows={11}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-xs sm:text-sm focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox title="TypeScript Interfaces" value={output} mono className="h-full" />
        </div>
      </div>
    </ToolLayout>
  );
}
