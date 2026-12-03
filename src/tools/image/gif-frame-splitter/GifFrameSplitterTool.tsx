import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, stripFileExtension } from '../../../utils/fileUtils';

interface ExtractedFrame {
  index: number;
  delayMs: number;
  filename: string;
  url: string;
  blob: Blob;
}

export default function GifFrameSplitterTool() {
  const tool = getToolBySlug('gif-frame-splitter')!;
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [sourceName, setSourceName] = useState<string>('animation');
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      frames.forEach((f) => URL.revokeObjectURL(f.url));
    };
  }, [frames]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    setProcessing(true);
    setZipBlob(null);

    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const { GifReader } = await import('omggif');
      const reader = new GifReader(bytes);
      const total = reader.numFrames();
      if (total <= 0) {
        throw new Error('ไม่พบเฟรมภาพภายในไฟล์ GIF นี้');
      }

      const width = reader.width;
      const height = reader.height;
      const base = stripFileExtension(file.name);
      setSourceName(base);

      const compCanvas = document.createElement('canvas');
      compCanvas.width = width;
      compCanvas.height = height;
      const compCtx = compCanvas.getContext('2d');
      if (!compCtx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

      const frameCanvas = document.createElement('canvas');
      frameCanvas.width = width;
      frameCanvas.height = height;
      const frameCtx = frameCanvas.getContext('2d');
      if (!frameCtx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      const outFrames: ExtractedFrame[] = [];

      const rgbaBuffer = new Uint8ClampedArray(width * height * 4);
      let prevComposite: ImageData | null = null;

      for (let i = 0; i < total; i++) {
        const info = reader.frameInfo(i);
        if (info.disposal === 3) {
          prevComposite = compCtx.getImageData(0, 0, width, height);
        }

        rgbaBuffer.fill(0);
        reader.decodeAndBlitFrameRGBA(i, rgbaBuffer);
        const imgData = new ImageData(rgbaBuffer, width, height);
        frameCtx.putImageData(imgData, 0, 0);

        // Draw decoded patch onto persistent compositing canvas
        compCtx.drawImage(
          frameCanvas,
          info.x,
          info.y,
          info.width,
          info.height,
          info.x,
          info.y,
          info.width,
          info.height,
        );

        const blob = await canvasToBlob(compCanvas, 'image/png');
        const filename = `${base}-frame-${String(i + 1).padStart(3, '0')}.png`;
        zip.file(filename, blob);
        outFrames.push({
          index: i + 1,
          delayMs: (info.delay || 10) * 10,
          filename,
          url: URL.createObjectURL(blob),
          blob,
        });

        if (info.disposal === 2) {
          compCtx.clearRect(info.x, info.y, info.width, info.height);
        } else if (info.disposal === 3 && prevComposite) {
          compCtx.putImageData(prevComposite, 0, 0);
        }
      }

      const archive = await zip.generateAsync({ type: 'blob' });
      setFrames((prev) => {
        prev.forEach((f) => URL.revokeObjectURL(f.url));
        return outFrames;
      });
      setZipBlob(archive);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถแตกเฟรมจากไฟล์ GIF ได้');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/gif,.gif"
          allowedExtensionsLabel="GIF (.gif)"
          title="อัปโหลดไฟล์ GIF เพื่อแตกออกมาเป็นภาพนิ่ง PNG ทีละเฟรม"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {processing && (
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
            กำลังถอดรหัสเฟรมจากไฟล์ GIF...
          </p>
        )}

        {frames.length > 0 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                พบทั้งหมด {frames.length} เฟรม
              </p>
              <DownloadButton
                blob={zipBlob}
                filename={`${sourceName}-frames.zip`}
                label={`ดาวน์โหลดทุกเฟรม (${frames.length} รูป .ZIP)`}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {frames.map((frame) => (
                <div
                  key={frame.filename}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 space-y-2"
                >
                  <div className="aspect-square flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-950 overflow-hidden">
                    <img
                      src={frame.url}
                      alt={`เฟรมที่ ${frame.index}`}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      #{frame.index} ({frame.delayMs} ms)
                    </span>
                    <a
                      href={frame.url}
                      download={frame.filename}
                      className="font-medium text-teal-700 dark:text-teal-400 hover:underline"
                    >
                      PNG
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
