import React from 'react';
import { useAppStore } from '../lib/store';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useAppStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full px-4">
      {toasts.map((toast) => {
        let bg = "bg-slate-900 text-white border-slate-800";
        let Icon = Info;

        if (toast.type === 'success') {
          bg = "bg-emerald-950 text-emerald-100 border-emerald-800";
          Icon = CheckCircle2;
        } else if (toast.type === 'error') {
          bg = "bg-red-950 text-red-100 border-red-800";
          Icon = XCircle;
        } else if (toast.type === 'warning') {
          bg = "bg-amber-950 text-amber-100 border-amber-800";
          Icon = AlertTriangle;
        }

        return (
          <div
            key={toast.id}
            className={`p-4 rounded-2xl border shadow-2xl flex items-start justify-between gap-3 text-xs animate-in slide-in-from-bottom-2 ${bg}`}
          >
            <div className="flex items-start gap-2.5">
              <Icon className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm">{toast.title}</div>
                {toast.description && <p className="text-[11px] opacity-80 mt-0.5">{toast.description}</p>}
              </div>
            </div>
            <button onClick={() => removeToast(toast.id)} className="opacity-60 hover:opacity-100 p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
