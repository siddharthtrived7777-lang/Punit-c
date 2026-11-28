import { Check } from 'lucide-react';
import { ToastItem } from '../types/order';

interface ToastProps {
  toast: ToastItem | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="toast-notification"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] bg-[#1F1A14] text-[#FAF7F2] px-4 py-3 rounded-xl shadow-lg border border-white/10 flex items-center gap-2.5 text-sm font-medium"
    >
      <span className="w-5 h-5 rounded-full bg-amber-600/25 text-amber-400 inline-flex items-center justify-center shrink-0">
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
      </span>
      <span className="truncate">{toast.message}</span>
    </div>
  );
}
