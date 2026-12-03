let workerConfigured = false;

async function getPdfJs() {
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
