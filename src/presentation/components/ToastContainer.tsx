import { AlertOctagon, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useAppStore } from '@presentation/store/useAppStore';

const STYLES = {
  success: 'bg-emerald-900 text-white border-emerald-700',
  warning: 'bg-amber-600 text-white border-amber-500',
  info: 'bg-blue-700 text-white border-blue-600',
  error: 'bg-red-700 text-white border-red-600'
};

export function ToastContainer() {
  const { toasts, removeToast } = useAppStore();
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed top-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const Icon =
          t.type === 'success'
            ? CheckCircle2
            : t.type === 'warning'
              ? AlertTriangle
              : t.type === 'error'
                ? AlertOctagon
                : Info;
        return (
          <div
            key={t.id}
            className={
              'pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ' +
              STYLES[t.type]
            }
          >
            <div className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t.message}</span>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="rounded p-0.5 opacity-80 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
