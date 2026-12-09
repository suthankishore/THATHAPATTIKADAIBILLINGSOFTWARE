import React, { useEffect, useState } from 'react';
import { Printer, PlusCircle, CheckCircle2, X } from 'lucide-react';
import { api } from '../../services/api';
import { DEFAULT_SHOP_SETTINGS, ThermalReceipt } from './ThermalReceipt';

export const ReceiptModal = ({ isOpen, bill, onClose, onStartNewBill }) => {
  const [shopSettings, setShopSettings] = useState(DEFAULT_SHOP_SETTINGS);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    api
      .getSettings()
      .then((res) => {
        if (active && res?.settings) {
          setShopSettings((prev) => ({ ...prev, ...res.settings }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen || !bill) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden flex flex-col border border-zinc-200">
        {/* Top Success Banner */}
        <div className="bg-emerald-600 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={20} className="stroke-[2.5]" />
            <span className="font-bold text-sm">Bill Completed Successfully!</span>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-100 hover:text-white p-1 rounded-lg hover:bg-emerald-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Receipt Paper Area (Target for print) */}
        <div className="p-5 max-h-[70vh] overflow-y-auto bg-zinc-50">
          <ThermalReceipt bill={bill} settings={shopSettings} />
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-white border-t border-zinc-200 grid grid-cols-2 gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-zinc-300 hover:bg-zinc-100 font-bold text-sm text-zinc-800 transition-colors shadow-sm"
          >
            <Printer size={17} />
            <span>Print Receipt</span>
          </button>

          <button
            onClick={onStartNewBill}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 font-black text-sm shadow-brand ring-1 ring-yellow-400 transition-all active:scale-95"
          >
            <PlusCircle size={17} />
            <span>Start New Bill</span>
          </button>
        </div>
      </div>
    </div>
  );
};
