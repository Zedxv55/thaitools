import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';
import { computeGridSlices } from '../../../utils/mediaUtils';

interface TileOutput {
  index: number;
  filename: string;
  blob: Blob;
  url: string;
}

export default function IgGridSplitterTool() {
  const tool = getToolBySlug('ig-grid-splitter')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [layout, setLayout] = useState<'3x1' | '3x2' | '3x3'>('3x3');
  const [squareCrop, setSquareCrop] = useState<boolean>(true);
  const [tiles, setTiles] = useState<TileOutput[]>([]);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      tiles.forEach((t) => URL.revokeObjectURL(t.url));
    };
  }, [tiles]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const loaded = await loadImageFromFile(file);
      setSourceFile(file);
      setLoadedImg(loaded.image);
      window.setTimeout(() => URL.revokeObjectURL(loaded.objectUrl), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  useEffect(() => {
    if (!loadedImg || !sourceFile) return;
    let cancelled = false;

    const generate = async () => {
      setProcessing(true);
      setError(null);
      try {
        const [colsStr, rowsStr] = layout.split('x');
        const cols = Number(colsStr);
        const rows = Number(rowsStr);
        const rects = computeGridSlices(
          loadedImg.naturalWidth,
          loadedImg.naturalHeight,
          cols,
          rows,
          squareCrop,
        );

        const baseName = stripFileExtension(sourceFile.name);
        const generated: TileOutput[] = [];
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();

        for (const rect of rects) {
          const canvas = document.createElement('canvas');
          canvas.width = rect.sw;
          canvas.height = rect.sh;
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          ctx.drawImage(
            loadedImg,
            rect.sx,
            rect.sy,
            rect.sw,
            rect.sh,
            0,
            0,
            rect.sw,
            rect.sh,
          );
          const blob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
          const filename = `${baseName}-ig-${String(rect.index).padStart(2, '0')}-${rect.filenameSuffix}.jpg`;
          zip.file(filename, blob);
          generated.push({
            index: rect.index,
            filename,
            blob,
            url: URL.createObjectURL(blob),
          });
        }

        const archive = await zip.generateAsync({ type: 'blob' });
        if (cancelled) {
          generated.forEach((t) => URL.revokeObjectURL(t.url));
          return;
        }
        setTiles((prev) => {
          prev.forEach((p) => URL.revokeObjectURL(p.url));
          return generated;
        });
        setZipBlob(archive);
      } catch {
        if (!cancelled) setError('เกิดข้อผิดพลาดระหว่างแบ่งตารางภาพ');
      } finally {
        if (!cancelled) setProcessing(false);
      }
    };

    void generate();
    return () => {
      cancelled = true;
    };
  }, [loadedImg, sourceFile, layout, squareCrop]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          allowedExtensionsLabel="PNG, JPG, WebP"
          title="อัปโหลดภาพสำหรับแบ่งเป็นตาราง 3 คอลัมน์บน Instagram"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {loadedImg && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">รูปแบบตาราง:</span>
                {(['3x1', '3x2', '3x3'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLayout(preset)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      layout === preset
                        ? 'bg-teal-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {preset === '3x1' ? '3×1 (3 ภาพ)' : preset === '3x2' ? '3×2 (6 ภาพ)' : '3×3 (9 ภาพ)'}
                  </button>
                ))}
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 ml-2">
                  <input
                    type="checkbox"
                    checked={squareCrop}
                    onChange={(e) => setSquareCrop(e.target.checked)}
                    className="accent-teal-600"
                  />
                  <span>ตัดแต่ละช่องให้เป็นจัตุรัส 1:1 อัตโนมัติ</span>
                </label>
              </div>

              <DownloadButton
                blob={zipBlob}
                disabled={processing || !zipBlob}
                filename={`ig-grid-${layout}.zip`}
                label={processing ? 'กำลังสร้างไฟล์ ZIP...' : 'ดาวน์โหลดทั้งหมด (.ZIP)'}
              />
            </div>

            {tiles.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  วิธีโพสต์ลง Instagram: ให้โพสต์เรียงจากชิ้นสุดท้าย ({tiles.length}) ย้อนกลับมาชิ้นที่ 1 เพื่อให้ภาพต่อกันพอดีบนหน้าโปรไฟล์
                </p>
                <div className="grid grid-cols-3 gap-2 max-w-xl mx-auto">
                  {tiles.map((tile) => (
                    <div
                      key={tile.filename}
                      className="group relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900"
                    >
                      <img src={tile.url} alt={`ช่องที่ ${tile.index}`} className="w-full h-auto block" />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-slate-900/75 px-2 py-1 text-[11px] text-white">
                        <span>#{tile.index}</span>
                        <a
                          href={tile.url}
                          download={tile.filename}
                          className="underline hover:text-teal-300"
                        >
                          โหลด
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
