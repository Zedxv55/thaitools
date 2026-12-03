import { removeSolidBackgroundBuffer, type BackgroundRemovalOptions, type BackgroundRemovalResult } from './backgroundRemoval';

export interface BgWorkerRequest {
  id: number;
  buffer: ArrayBuffer;
  width: number;
  height: number;
  options: BackgroundRemovalOptions;
}

export interface BgWorkerResponse {
  id: number;
  result?: {
    buffer: ArrayBuffer;
    removedPixels: number;
    targetColor: BackgroundRemovalResult['targetColor'];
  };
  error?: string;
}

self.onmessage = (event: MessageEvent<BgWorkerRequest>) => {
  const { id, buffer, width, height, options } = event.data;
  try {
    const input = new Uint8ClampedArray(buffer);
    const res = removeSolidBackgroundBuffer(input, width, height, options);
    const outBuffer = res.output.buffer as ArrayBuffer;
    const response: BgWorkerResponse = {
      id,
      result: {
        buffer: outBuffer,
        removedPixels: res.removedPixels,
        targetColor: res.targetColor,
      },
    };
    const workerSelf = self as unknown as {
      postMessage: (message: BgWorkerResponse, transfer?: Transferable[]) => void;
    };
    workerSelf.postMessage(response, [outBuffer]);
  } catch (err) {
    const response: BgWorkerResponse = {
      id,
      error: err instanceof Error ? err.message : 'ไม่สามารถประมวลผลภาพใน Worker ได้',
    };
    (self as unknown as { postMessage: (message: BgWorkerResponse) => void }).postMessage(response);
  }
};
