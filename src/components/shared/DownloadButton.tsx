import { Download } from 'lucide-react';

interface DownloadButtonProps {
  blob?: Blob | null;
  dataUrl?: string | null;
  filename: string;
  label?: string;
  className?: string;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DownloadButton({
  blob,
  dataUrl,
  filename,
  label = 'ดาวน์โหลด',
  className = '',
  disabled = false,
  variant = 'primary',
  onClick,
}: DownloadButtonProps) {
  const handleDownload = () => {
    if (disabled) return;
    if (onClick) {
      onClick();
      return;
    }
    if (blob) {
      triggerBlobDownload(blob, filename);
      return;
    }
    if (dataUrl) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const styles =
    variant === 'primary'
      ? 'bg-teal-600 hover:bg-teal-700 text-white border border-transparent'
      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700';

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={disabled || (!blob && !dataUrl && !onClick)}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600 ${styles} ${className}`}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
