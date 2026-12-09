import React from 'react';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export const DEFAULT_SHOP_SETTINGS = {
  shop_name: 'Thatha Patti Kadai',
  tagline: 'சாப்பிடலாம் வாங்க',
  address: 'No. 12, South Street, Madurai, Tamil Nadu',
  phone: '+91 98765 43210',
  bill_prefix: 'TPK-',
  receipt_footer: 'Thank you for dining with us! Visit again!',
  upi_id: 'thathapattikadai@upi',
};

export const ThermalReceipt = ({ bill, settings = DEFAULT_SHOP_SETTINGS }) => {
  if (!bill) return null;

  const shop = { ...DEFAULT_SHOP_SETTINGS, ...settings };
  const rawFormatted =
    bill.bill_number_formatted || `#${String(bill.bill_number || 0).padStart(6, '0')}`;
  const billLabel = shop.bill_prefix
    ? `${shop.bill_prefix}${String(bill.bill_number || 0).padStart(6, '0')}`
    : rawFormatted;

  return (
    <div
      id="thermal-receipt"
      className="bg-white p-5 rounded-2xl border border-zinc-300 shadow-sm text-zinc-900 font-mono text-xs leading-relaxed"
    >
      {/* Header / Logo */}
      <div className="text-center pb-3 border-b border-dashed border-zinc-300">
        <img
          src={shop.logo_url || '/logo.png'}
          alt="Logo"
          className="w-14 h-14 mx-auto rounded-full mb-1.5 object-cover ring-2 ring-brand-yellow"
        />
        <h2 className="font-black text-sm tracking-tight text-zinc-950 uppercase">
          தாத்தா பாட்டி கடை
        </h2>
        <p className="text-[11px] font-bold text-zinc-700 uppercase">
          {shop.shop_name}
        </p>
        <p className="text-[10px] text-zinc-500 mt-0.5">{shop.address}</p>
        <p className="text-[10px] text-zinc-500">Phone: {shop.phone}</p>
      </div>

      {/* Bill Metadata */}
      <div className="py-2.5 border-b border-dashed border-zinc-300 flex justify-between text-[11px]">
        <div>
          <span className="text-zinc-500">Bill No: </span>
          <span className="font-bold text-zinc-950">{billLabel}</span>
        </div>
        <div className="text-right text-[10px] text-zinc-600">
          {formatDateTime(bill.completed_at)}
        </div>
      </div>

      {/* Items Table */}
      <div className="py-2.5 border-b border-dashed border-zinc-300 space-y-1.5">
        <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wider pb-1">
          <span>Item</span>
          <span className="text-center">Qty</span>
          <span className="text-right">Total</span>
        </div>

        {bill.items &&
          bill.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center text-[11px]">
              <div className="truncate pr-2 max-w-[130px] font-medium text-zinc-900">
                {item.product_name || item.name}
              </div>
              <div className="text-zinc-600 font-semibold text-center w-8">
                {item.quantity}
              </div>
              <div className="font-bold text-right text-zinc-950">
                {formatCurrency(item.line_total)}
              </div>
            </div>
          ))}
      </div>

      {/* Calculations */}
      <div className="py-2.5 border-b border-dashed border-zinc-300 space-y-1 text-[11px]">
        <div className="flex justify-between text-zinc-600">
          <span>Subtotal</span>
          <span>{formatCurrency(bill.subtotal)}</span>
        </div>
        {bill.discount > 0 && (
          <div className="flex justify-between text-emerald-700 font-medium">
            <span>Discount</span>
            <span>-{formatCurrency(bill.discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm font-black text-zinc-950 pt-1 border-t border-zinc-200">
          <span>TOTAL</span>
          <span>{formatCurrency(bill.total)}</span>
        </div>
      </div>

      {/* Payment Details */}
      <div className="py-2.5 border-b border-dashed border-zinc-300 text-[10px] space-y-0.5 text-zinc-600">
        <div className="flex justify-between">
          <span>Payment Method:</span>
          <span className="font-bold uppercase text-zinc-900">{bill.payment_method}</span>
        </div>
        {bill.payment_method === 'CASH' && bill.cash_received !== null && (
          <>
            <div className="flex justify-between">
              <span>Cash Received:</span>
              <span className="font-semibold">{formatCurrency(bill.cash_received)}</span>
            </div>
            <div className="flex justify-between font-bold text-zinc-900">
              <span>Change:</span>
              <span>{formatCurrency(bill.change_amount)}</span>
            </div>
          </>
        )}
      </div>

      {/* Receipt Footer */}
      <div className="text-center pt-3 text-[10px] text-zinc-600 space-y-0.5">
        {shop.tagline && <p className="font-bold text-zinc-800">{shop.tagline}</p>}
        <p>{shop.receipt_footer}</p>
      </div>
    </div>
  );
};
