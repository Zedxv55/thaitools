import React from 'react';
import { CopyButton } from './CopyButton';

interface ResultBoxProps {
  title: string;
  value?: string;
  children?: React.ReactNode;
  copyText?: string;
  actions?: React.ReactNode;
  mono?: boolean;
  className?: string;
}

export function ResultBox({
  title,
  value,
  children,
  copyText,
  actions,
  mono = false,
  className = '',
}: ResultBoxProps) {
  const textToCopy = copyText ?? value;

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
        <div className="flex items-center gap-2">
          {textToCopy !== undefined && <CopyButton text={textToCopy} size="sm" />}
          {actions}
        </div>
      </div>
      {children ? (
        children
      ) : (
        <div
          className={`rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-words ${
            mono ? 'font-mono-code text-xs sm:text-sm' : ''
          }`}
        >
          {value || '—'}
        </div>
      )}
    </div>
  );
}
