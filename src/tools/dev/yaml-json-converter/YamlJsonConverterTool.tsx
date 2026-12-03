import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';

const SAMPLE_YAML = `app:
  name: ThaiTools
  version: 2.0
  clientOnly: true
categories:
  - id: dev
    label: นักพัฒนา
  - id: finance
    label: การเงิน`;

export default function YamlJsonConverterTool() {
  const tool = getToolBySlug('yaml-json-converter')!;
  const [mode, setMode] = useState<'yaml-to-json' | 'json-to-yaml'>('yaml-to-json');
  const [input, setInput] = useState(SAMPLE_YAML);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!input.trim()) {
        if (active) {
          setOutput('');
          setError(null);
        }
        return;
      }
      try {
        const yaml = await import('js-yaml');
        if (!active) return;
        if (mode === 'yaml-to-json') {
          const parsed = yaml.load(input);
          setOutput(JSON.stringify(parsed, null, 2));
        } else {
          const parsed = JSON.parse(input) as unknown;
          setOutput(yaml.dump(parsed, { indent: 2, lineWidth: -1 }));
        }
        setError(null);
      } catch (err) {
        if (active) {
          setOutput('');
          setError(err instanceof Error ? `รูปแบบไม่ถูกต้อง: ${err.message}` : 'ไม่สามารถแปลง YAML / JSON ได้');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [input, mode]);

  const blob = output
    ? new Blob([output], { type: mode === 'yaml-to-json' ? 'application/json;charset=utf-8' : 'text/yaml;charset=utf-8' })
    : null;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('yaml-to-json');
              if (output && !error) setInput(output);
            }}
            className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
              mode === 'yaml-to-json'
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            YAML → JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('json-to-yaml');
              if (output && !error) setInput(output);
            }}
            className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
              mode === 'json-to-yaml'
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            JSON → YAML
          </button>
        </div>

        <ErrorBox message={error} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="yaml-json-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {mode === 'yaml-to-json' ? 'โค้ด YAML ต้นฉบับ' : 'โค้ด JSON ต้นฉบับ'}
            </label>
            <textarea
              id="yaml-json-input"
              rows={11}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-xs sm:text-sm focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox
            title={mode === 'yaml-to-json' ? 'ผลลัพธ์ JSON' : 'ผลลัพธ์ YAML'}
            value={output}
            mono
            className="h-full"
            actions={
              <DownloadButton
                blob={blob}
                filename={mode === 'yaml-to-json' ? 'converted.json' : 'converted.yaml'}
                label={mode === 'yaml-to-json' ? 'โหลด .json' : 'โหลด .yaml'}
              />
            }
          />
        </div>
      </div>
    </ToolLayout>
  );
}
