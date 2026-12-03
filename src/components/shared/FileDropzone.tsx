import React, { useId, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { formatBytes } from '../../utils/fileUtils';
import { ErrorBox } from './ErrorBox';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  maxSizeBytes?: number;
  maxFiles?: number;
  title?: string;
  subtitle?: string;
  onFilesSelected: (files: File[]) => void;
  allowedExtensionsLabel?: string;
}

export function FileDropzone({
  accept,
  multiple = false,
  maxSizeBytes = 25 * 1024 * 1024,
  maxFiles = 20,
  title = 'ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์',
  subtitle,
  onFilesSelected,
  allowedExtensionsLabel,
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const acceptRules = accept
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const isFileAccepted = (file: File): boolean => {
    if (acceptRules.length === 0) return true;
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();
    return acceptRules.some((rule) => {
      if (rule.startsWith('.')) return fileName.endsWith(rule);
      if (rule.endsWith('/*')) return fileType.startsWith(rule.slice(0, -1));
      return fileType === rule;
    });
  };

  const validateAndEmit = (fileList: FileList | null) => {
    setError(null);
    if (!fileList || fileList.length === 0) return;

    const rawFiles = Array.from(fileList);
    if (!multiple && rawFiles.length > 1) {
      setError('กรุณาเลือกทีละ 1 ไฟล์เท่านั้น');
      return;
    }
    if (multiple && rawFiles.length > maxFiles) {
      setError(`เลือกได้สูงสุด ${maxFiles} ไฟล์ต่อครั้ง`);
      return;
    }

    const validFiles: File[] = [];
    for (const file of rawFiles) {
      if (file.size === 0) {
        setError(`ไฟล์ "${file.name}" มีขนาด 0 ไบต์ (ไฟล์ว่างหรือเสียหาย)`);
        return;
      }
      if (file.size > maxSizeBytes) {
        setError(`ไฟล์ "${file.name}" มีขนาดเกินกำหนด (สูงสุด ${formatBytes(maxSizeBytes)})`);
        return;
      }
      if (!isFileAccepted(file)) {
        setError(
          `ไม่รองรับชนิดไฟล์ "${file.name}"${
            allowedExtensionsLabel ? ` (รองรับเฉพาะ ${allowedExtensionsLabel})` : ''
          }`,
        );
        return;
      }
      validFiles.push(file);
    }

    onFilesSelected(validFiles);
  };

  return (
    <div className="space-y-3">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          validateAndEmit(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed px-6 py-8 text-center cursor-pointer transition-colors focus-within:outline-2 focus-within:outline-teal-600 ${
          isDragging
            ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/30'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 hover:border-teal-500/70 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
        }`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-600/10 text-teal-700 dark:text-teal-400">
          <UploadCloud className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">{title}</p>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {subtitle ||
              `${allowedExtensionsLabel ? `รองรับ ${allowedExtensionsLabel} · ` : ''}ขนาดสูงสุด ${formatBytes(
                maxSizeBytes,
              )}${multiple ? ` · เลือกได้หลายไฟล์ (สูงสุด ${maxFiles} ไฟล์)` : ''}`}
          </p>
        </div>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            validateAndEmit(e.target.files);
            e.target.value = '';
          }}
          className="sr-only"
        />
      </label>
      <ErrorBox message={error} />
    </div>
  );
}
