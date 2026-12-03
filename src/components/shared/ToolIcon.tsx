import {
  Activity,
  Binary,
  Braces,
  Calculator,
  Code2,
  Combine,
  Crop,
  FileImage,
  FileSpreadsheet,
  FileText,
  GitCompare,
  Image,
  KeyRound,
  Landmark,
  Minimize2,
  Percent,
  QrCode,
  RefreshCw,
  RotateCw,
  Ruler,
  Scaling,
  Scissors,
  Sparkles,
  Type,
  Wrench,
} from 'lucide-react';

const ICON_MAP = {
  Activity,
  Binary,
  Braces,
  Calculator,
  Code2,
  Combine,
  Crop,
  FileImage,
  FileSpreadsheet,
  FileText,
  GitCompare,
  Image,
  KeyRound,
  Landmark,
  Minimize2,
  Percent,
  QrCode,
  RefreshCw,
  RotateCw,
  Ruler,
  Scaling,
  Scissors,
  Sparkles,
  Type,
  Wrench,
} as const;

interface ToolIconProps {
  name: string;
  className?: string;
}

export function ToolIcon({ name, className = 'h-5 w-5' }: ToolIconProps) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Wrench;
  return <Icon className={className} aria-hidden="true" />;
}
