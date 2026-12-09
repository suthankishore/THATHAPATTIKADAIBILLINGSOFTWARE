import React, { useState } from 'react';
import { X, Share2, PlusSquare, Monitor, Check, Smartphone, Download } from 'lucide-react';

export const PWAInstallModal = ({ isOpen, onClose }) => {
  const isIOSDevice = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase()) || 
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const [tab, setTab] = useState(isIOSDevice ? 'ios' : 'desktop');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-6 max-w-md w-full text-white shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800 transition-colors"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <img
            src="/logo.png"
            alt="App Logo"
            className="w-12 h-12 rounded-2xl ring-2 ring-brand-yellow shadow-md object-cover bg-white"
          />
          <div>
            <h3 className="font-black text-base text-white">Install TPK POS App</h3>
            <p className="text-xs text-brand-yellow font-semibold">தாத்தா பாட்டி கடை</p>
          </div>
        </div>

        <p className="text-xs text-zinc-300 mb-4 leading-relaxed">
          Install as a standalone app on your PC or phone for a full-screen, ultra-fast counter billing experience!
        </p>

        {/* Device selector tabs */}
        <div className="flex gap-2 p-1 bg-zinc-950 rounded-xl mb-4 border border-zinc-800">
          <button
            type="button"
            onClick={() => setTab('desktop')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
              tab === 'desktop' ? 'bg-brand-yellow text-zinc-950 shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Monitor size={13} /> PC / Chrome
          </button>
          <button
            type="button"
            onClick={() => setTab('android')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
              tab === 'android' ? 'bg-brand-yellow text-zinc-950 shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Smartphone size={13} /> Android
          </button>
          <button
            type="button"
            onClick={() => setTab('ios')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
              tab === 'ios' ? 'bg-brand-yellow text-zinc-950 shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Share2 size={13} /> iPhone
          </button>
        </div>

        {tab === 'desktop' && (
          <div className="space-y-3 bg-zinc-950/70 p-3.5 rounded-2xl border border-zinc-800 mb-5">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-brand-yellow">
                <Download size={14} />
              </div>
              <div className="text-xs text-zinc-300">
                <span className="font-bold text-white">1. Address bar icon:</span> Click the <span className="text-brand-yellow font-bold">Install (⊕)</span> button in Chrome / Edge address bar.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-brand-yellow">
                <Check size={14} />
              </div>
              <div className="text-xs text-zinc-300">
                <span className="font-bold text-white">2. Or Chrome Menu:</span> Click ⋮ → <span className="font-bold text-brand-yellow">"Save and share" → "Install Thatha Patti Kadai"</span>.
              </div>
            </div>
          </div>
        )}

        {tab === 'android' && (
          <div className="space-y-3 bg-zinc-950/70 p-3.5 rounded-2xl border border-zinc-800 mb-5">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-brand-yellow">
                <Download size={14} />
              </div>
              <div className="text-xs text-zinc-300">
                <span className="font-bold text-white">1. Tap Menu (⋮):</span> In mobile Chrome, tap the 3 dots in the top-right.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-emerald-400">
                <PlusSquare size={14} />
              </div>
              <div className="text-xs text-zinc-300">
                <span className="font-bold text-white">2. Tap "Install App"</span> or <span className="font-bold text-brand-yellow">"Add to Home screen"</span>.
              </div>
            </div>
          </div>
        )}

        {tab === 'ios' && (
          <div className="space-y-3 bg-zinc-950/70 p-3.5 rounded-2xl border border-zinc-800 mb-5">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-brand-yellow">
                <Share2 size={14} />
              </div>
              <div className="text-xs text-zinc-300">
                <span className="font-bold text-white">1. Tap Share button</span> in Safari's bottom toolbar.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5 text-brand-yellow">
                <PlusSquare size={14} />
              </div>
              <div className="text-xs text-zinc-300">
                <span className="font-bold text-white">2. Scroll down & tap</span> <span className="font-bold text-brand-yellow">"Add to Home Screen"</span>.
              </div>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-3 bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all active:scale-95"
        >
          Got It
        </button>
      </div>
    </div>
  );
};
