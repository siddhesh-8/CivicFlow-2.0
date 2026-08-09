import React from 'react';
import { Smartphone, Download, X } from 'lucide-react';

export const PWAInstallBanner: React.FC = () => {
  const [dismissed, setDismissed] = React.useState(false);
  const [deferredPrompt, setDeferredPrompt] = React.useState<any>(null);

  React.useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (dismissed) return null;

  const handleInstall = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(() => setDeferredPrompt(null));
    } else {
      alert('To install CivicFlow on your phone: Tap browser Menu -> "Add to Home Screen".');
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white px-4 py-3 border-b border-blue-800/50 flex items-center justify-between text-xs font-medium">
      <div className="flex items-center gap-2 max-w-xl">
        <Smartphone className="w-4 h-4 text-blue-400 shrink-0" />
        <span>Install <strong>CivicFlow</strong> as a mobile app for fast 1-tap civic issue reporting on the go!</span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={handleInstall}
          className="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-white font-bold text-xs shadow flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Add to Home Screen
        </button>
        <button onClick={() => setDismissed(true)} className="text-slate-400 hover:text-white p-1">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
