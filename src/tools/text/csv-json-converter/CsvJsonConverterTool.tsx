import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { convertJsonToCsv, parseCsvToJson } from '../../../utils/thaiTextAdvanced';

const SAMPLE_CSV = `รหัสสินค้า,ชื่อสินค้า,ราคา,หมวดหมู่
P001,"สมุดโน้ตปกแข็ง, ขนาด A5",120,เครื่องเขียน
P002,ปากกาเจลหมึกดำ 0.5 มม.,35,เครื่องเขียน
P003,แฟ้มเอกสารพลาสติก A4,48,อุปกรณ์สำนักงาน`;

export default function CsvJsonConverterTool() {
  const tool = getToolBySlug('csv-json-converter')!;
  const [mode, setMode] = useState<'csv-to-json' | 'json-to-csv'>('csv-to-json');
  const [delimiter, setDelimiter] = useState<string>(',');
  const [input, setInput] = useState(SAMPLE_CSV);
  const [includeBom, setIncludeBom] = useState(true);
  const [fileError, setFileError] = useState<string | null>(null);

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: null };
    try {
      if (mode === 'csv-to-json') {
        const rows = parseCsvToJson(input, delimiter);
        return { output: JSON.stringify(rows, null, 2), error: null };
      }
      const csv = convertJsonToCsv(input, delimiter);
      return { output: csv, error: null };
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'ไม่สามารถแปลงข้อมูลได้ กรุณาตรวจสอบรูปแบบ',
      };
    }
  }, [input, mode, delimiter]);

  const downloadBlob = useMemo(() => {
    if (!output) return null;
    if (mode === 'csv-to-json') {
      return new Blob([output], { type: 'application/json;charset=utf-8' });
    }
    const content = includeBom ? `\uFEFF${output}` : output;
    return new Blob([content], { type: 'text/csv;charset=utf-8' });
  }, [output, mode, includeBom]);

  const handleFiles = async (files: File[]) => {
    setFileError(null);
    const f = files[0];
    if (!f) return;
    try {
      const text = await f.text();
      setInput(text);
      if (f.name.toLowerCase().endsWith('.json')) {
        setMode('json-to-csv');
      } else if (f.name.toLowerCase().endsWith('.csv')) {
        setMode('csv-to-json');
      }
    } catch {
      setFileError('ไม่สามารถอ่านไฟล์ข้อความได้');
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('csv-to-json');
                if (output && !error) setInput(output);
              }}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                mode === 'csv-to-json'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              CSV → JSON
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('json-to-csv');
                if (output && !error) setInput(output);
              }}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                mode === 'json-to-csv'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              JSON → CSV (Excel ไทย)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <span>ตัวคั่น:</span>
              <select
                value={delimiter}
                onChange={(e) => setDelimiter(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs sm:text-sm"
              >
                <option value=",">จุลภาค ( , )</option>
                <option value=";">อัฒภาค ( ; )</option>
                <option value={'\t'}>แท็บ (Tab / TSV)</option>
              </select>
            </label>

            {mode === 'json-to-csv' && (
              <label className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBom}
                  onChange={(e) => setIncludeBom(e.target.checked)}
                  className="accent-teal-600"
                />
                <span>ใส่ UTF-8 BOM (เปิด Excel ไม่เพี้ยน)</span>
              </label>
            )}
          </div>
        </div>

        <FileDropzone
          accept=".csv,.json,.txt,text/csv,application/json,text/plain"
          allowedExtensionsLabel="CSV, JSON, TXT"
          title="อัปโหลดไฟล์ .csv หรือ .json (ไม่บังคับ — หรือวางข้อมูลด้านล่าง)"
          onFilesSelected={handleFiles}
        />

        <ErrorBox message={fileError || error} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="csv-json-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {mode === 'csv-to-json' ? 'ข้อมูล CSV ต้นฉบับ' : 'ข้อมูล JSON Array ต้นฉบับ'}
            </label>
            <textarea
              id="csv-json-input"
              rows={10}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox
            title={mode === 'csv-to-json' ? 'ผลลัพธ์ JSON' : 'ผลลัพธ์ CSV'}
            value={output}
            mono
            className="h-full"
            actions={
              <DownloadButton
                blob={downloadBlob}
                filename={mode === 'csv-to-json' ? 'converted.json' : 'converted-thai-utf8.csv'}
                label={mode === 'csv-to-json' ? 'โหลด .json' : 'โหลด .csv'}
              />
            }
          />
        </div>
      </div>
    </ToolLayout>
  );
}
