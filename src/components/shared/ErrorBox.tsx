import { AlertCircle } from 'lucide-react';

interface ErrorBoxProps {
  message: string | null | undefined;
  className?: string;
}

export function ErrorBox({ message, className = '' }: ErrorBoxProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200 ${className}`}
    >
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
      <p className="leading-relaxed">{message}</p>
    </div>
  );
}
