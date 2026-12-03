import {
  removeSolidBackgroundBuffer,
  type BackgroundRemovalOptions,
  type BackgroundRemovalResult,
} from './backgroundRemoval';
import type { BgWorkerResponse } from './bgRemovalWorker';

let workerInstance: Worker | null = null;
let nextRequestId = 1;
const pending = new Map<
  number,
  {
    resolve: (res: BackgroundRemovalResult) => void;
    reject: (err: Error) => void;
  }
>();

function getWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  if (!workerInstance) {
    try {
      workerInstance = new Worker(new URL('./bgRemovalWorker.ts', import.meta.url), {
        type: 'module',
      });
      workerInstance.onmessage = (event: MessageEvent<BgWorkerResponse>) => {
        const { id, result, error } = event.data;
        const job = pending.get(id);
        if (!job) return;
        pending.delete(id);
        if (error || !result) {
          job.reject(new Error(error || 'ประมวลผลภาพไม่สำเร็จ'));
        } else {
          job.resolve({
            output: new Uint8ClampedArray(result.buffer),
            removedPixels: result.removedPixels,
            targetColor: result.targetColor,
          });
        }
      };
      workerInstance.onerror = () => {
        for (const [id, job] of pending) {
          pending.delete(id);
          job.reject(new Error('Web Worker หยุดทำงานชั่วคราว'));
        }
        workerInstance?.terminate();
        workerInstance = null;
      };
    } catch {
      return null;
    }
  }
  return workerInstance;
}

/**
 * Offloads background removal to a dedicated Web Worker for larger images (> 250K px),
 * falling back cleanly to synchronous execution when Workers are unavailable or for small icons/logos.
 */
export async function removeSolidBackgroundAsync(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options: BackgroundRemovalOptions,
): Promise<BackgroundRemovalResult> {
  const pixelCount = width * height;
  if (pixelCount < 250_000) {
    return removeSolidBackgroundBuffer(data, width, height, options);
  }

  const worker = getWorker();
  if (!worker) {
    return removeSolidBackgroundBuffer(data, width, height, options);
  }

  const copy = new Uint8ClampedArray(data);
  const id = nextRequestId++;

  return new Promise<BackgroundRemovalResult>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    worker.postMessage(
      {
        id,
        buffer: copy.buffer,
        width,
        height,
        options,
      },
      [copy.buffer],
    );
  }).catch(() => removeSolidBackgroundBuffer(data, width, height, options));
}
