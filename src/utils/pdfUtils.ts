let workerConfigured = false;

export async function getPdfJs() {
  const pdfjsLib = await import('pdfjs-dist');
  if (!workerConfigured) {
    const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
    workerConfigured = true;
  }
  return pdfjsLib;
}

export interface PdfPageThumbnail {
  pageNumber: number; // 1-indexed
  dataUrl: string;
  width: number;
  height: number;
}

export async function getPdfInfoAndThumbnails(
  bytes: Uint8Array,
  options: { maxPages?: number; scale?: number } = {},
): Promise<{ numPages: number; thumbnails: PdfPageThumbnail[] }> {
  const pdfjsLib = await getPdfJs();
  const copy = new Uint8Array(bytes);
  const loadingTask = pdfjsLib.getDocument({ data: copy });
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;
  const limit = options.maxPages ? Math.min(numPages, options.maxPages) : numPages;
  const scale = options.scale ?? 0.35;
  const thumbnails: PdfPageThumbnail[] = [];

  for (let i = 1; i <= limit; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      thumbnails.push({
        pageNumber: i,
        dataUrl: canvas.toDataURL('image/jpeg', 0.78),
        width: canvas.width,
        height: canvas.height,
      });
    }
    page.cleanup();
  }

  await loadingTask.destroy();
  return { numPages, thumbnails };
}

/**
 * แปลงข้อความภาษาไทย/อังกฤษให้เป็น PNG Uint8Array ผ่าน Canvas เพื่อฝังลงใน PDF (รองรับอักขระไทยครบ)
 */
export async function renderTextLabelToPngBytes(options: {
  text: string;
  fontSize?: number;
  color?: string;
  opacity?: number;
  fontWeight?: string;
  padding?: number;
}): Promise<{ pngBytes: Uint8Array; width: number; height: number }> {
  const {
    text,
    fontSize = 36,
    color = '#0f172a',
    opacity = 1,
    fontWeight = '600',
    padding = 16,
  } = options;

  const scale = 2;
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

  const fontSpec = `${fontWeight} ${fontSize * scale}px "Noto Sans Thai", "Plus Jakarta Sans", sans-serif`;
  mctx.font = fontSpec;
  const lines = text.split('\n');
  const widths = lines.map((line) => mctx.measureText(line).width);
  const textW = Math.max(20, Math.ceil(Math.max(...widths)));
  const lineH = Math.ceil(fontSize * scale * 1.35);

  const canvas = document.createElement('canvas');
  canvas.width = textW + padding * 2 * scale;
  canvas.height = lines.length * lineH + padding * 2 * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.font = fontSpec;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const centerX = canvas.width / 2;
  lines.forEach((line, idx) => {
    const y = padding * scale + idx * lineH + lineH / 2;
    ctx.fillText(line, centerX, y);
  });

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('สร้างภาพข้อความไม่สำเร็จ'))), 'image/png');
  });
  const buf = await blob.arrayBuffer();
  return {
    pngBytes: new Uint8Array(buf),
    width: canvas.width / scale,
    height: canvas.height / scale,
  };
}
