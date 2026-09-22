import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Calendar, 
  Eye, 
  Ban, 
  Printer, 
  Loader2, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Filter
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { 
  formatCurrency, 
  formatBillNumber, 
  formatDateTime 
} from '../utils/formatters';
import { api } from '../services/api';

export const BillingHistory = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [date, setDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [status, setStatus] = useState('');
  const [searchBillNo, setSearchBillNo] = useState('');

  // Selected Bill for Details
  const [selectedBill, setSelectedBill] = useState(null);
  
  // Cancel Bill Modal
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  const fetchBills = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (date) params.date = date;
      if (paymentMethod) params.payment_method = paymentMethod;
      if (status) params.status = status;
      if (searchBillNo) params.bill_number = searchBillNo;

      const res = await api.getBills(params);
      setBills(res.bills || []);
    } catch (err) {
      setError(err.message || 'Failed to load billing history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [date, paymentMethod, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBills();
  };

  const handleCancelConfirm = async () => {
    if (!cancelReason.trim()) {
      setCancelError('Please enter a cancellation reason.');
      return;
    }
    setCancelling(true);
    setCancelError(null);
    try {
      const res = await api.cancelBill(cancelTarget.id, cancelReason.trim());
      // Update local bills list
      setBills(prev => prev.map(b => b.id === res.bill.id ? res.bill : b));
      if (selectedBill && selectedBill.id === res.bill.id) {
        setSelectedBill(res.bill);
      }
      setCancelTarget(null);
      setCancelReason('');
    } catch (err) {
      setCancelError(err.message || 'Failed to cancel bill.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <AppLayout title="Billing History">
      <div className="space-y-5 max-w-7xl mx-auto pb-10">
        {/* Filter Controls Bar */}
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/90 shadow-sm space-y-3">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchBillNo}
                onChange={(e) => setSearchBillNo(e.target.value)}
                placeholder="Search by Bill Number (e.g. 1 or #000001)"
                className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm text-zinc-900 focus:outline-none focus:ring-1 focus:ring-brand-yellow"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold rounded-xl transition-colors"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-100 text-xs">
            <div className="flex items-center gap-1.5">
              <Filter size={14} className="text-zinc-400" />
              <span className="font-semibold text-zinc-500">Filter by:</span>
            </div>

            {/* Date Picker */}
            <div className="flex items-center gap-1">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-yellow"
              />
              {date && (
                <button
                  onClick={() => setDate('')}
                  className="text-zinc-400 hover:text-zinc-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Payment Method Filter */}
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-yellow"
            >
              <option value="">All Payments</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
            </select>

            {/* Status Filter */}
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-yellow"
            >
              <option value="">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            {(date || paymentMethod || status || searchBillNo) && (
              <button
                onClick={() => {
                  setDate('');
                  setPaymentMethod('');
                  setStatus('');
                  setSearchBillNo('');
                }}
                className="text-brand-yellow font-bold hover:underline ml-auto"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Bills Table / List */}
        <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-sm overflow-hidden">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center text-zinc-400 gap-2">
              <Loader2 size={32} className="animate-spin text-brand-yellow" />
              <p className="text-sm font-medium">Fetching bills...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-600">
              <p className="font-bold mb-1">Failed to fetch bills</p>
              <p className="text-xs">{error}</p>
            </div>
          ) : bills.length === 0 ? (
            <div className="p-12 text-center text-zinc-400">
              <p className="font-bold text-sm text-zinc-600">No bills found</p>
              <p className="text-xs mt-1">Try changing or clearing your search filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-zinc-50 text-zinc-500 uppercase font-semibold text-xs border-b border-zinc-200">
                    <th className="px-4 py-3">Bill No</th>
                    <th className="px-4 py-3">Date & Time</th>
                    <th className="px-4 py-3 text-center">Items</th>
                    <th className="px-4 py-3 text-right">Total Amount</th>
                    <th className="px-4 py-3 text-center">Payment</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80">
                  {bills.map((bill) => (
                    <tr 
                      key={bill.id} 
                      className={`hover:bg-zinc-50/80 transition-colors ${
                        bill.status === 'CANCELLED' ? 'bg-red-50/30' : ''
                      }`}
                    >
                      <td className="px-4 py-3 font-mono font-bold text-zinc-950">
                        {bill.bill_number_formatted}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 font-medium">
                        {formatDateTime(bill.completed_at)}
                      </td>
                      <td className="px-4 py-3 text-center text-zinc-600 font-semibold">
                        {bill.items_count}
                      </td>
                      <td className="px-4 py-3 text-right font-black text-zinc-950">
                        {formatCurrency(bill.total)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          bill.payment_method === 'CASH'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          {bill.payment_method}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          bill.status === 'COMPLETED'
                            ? 'bg-zinc-100 text-zinc-800'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {bill.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedBill(bill)}
                            title="View Receipt"
                            className="p-1.5 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors"
                          >
                            <Eye size={17} />
                          </button>
                          {bill.status === 'COMPLETED' && (
                            <button
                              onClick={() => {
                                setCancelTarget(bill);
                                setCancelReason('');
                                setCancelError(null);
                              }}
                              title="Cancel / Void Bill"
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Ban size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Bill Details Modal */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-zinc-200 flex flex-col">
            <div className="p-4 bg-zinc-950 text-white flex items-center justify-between">
              <div>
                <h4 className="font-bold text-base">Bill {selectedBill.bill_number_formatted}</h4>
                <p className="text-xs text-brand-yellow font-medium">Historical Snapshot</p>
              </div>
              <button
                onClick={() => setSelectedBill(null)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            {/* Bill Details Body */}
            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {selectedBill.status === 'CANCELLED' && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-red-700">
                    <Ban size={14} />
                    <span>THIS BILL WAS CANCELLED / VOIDED</span>
                  </div>
                  <p><span className="font-semibold">Reason:</span> {selectedBill.cancellation_reason || 'N/A'}</p>
                  <p><span className="font-semibold">Cancelled At:</span> {formatDateTime(selectedBill.cancelled_at)}</p>
                </div>
              )}

              <div className="flex justify-between text-xs text-zinc-600 pb-2 border-b border-zinc-200">
                <span>Date & Time:</span>
                <span className="font-semibold text-zinc-900">{formatDateTime(selectedBill.completed_at)}</span>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <h5 className="font-bold text-xs uppercase text-zinc-400 tracking-wider">Items Purchased</h5>
                <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden">
                  {selectedBill.items && selectedBill.items.map((item, idx) => (
                    <div key={idx} className="p-2.5 flex justify-between items-center text-xs bg-zinc-50/50">
                      <div>
                        <span className="font-bold text-zinc-900">{item.product_name}</span>
                        <div className="text-[11px] text-zinc-500 font-medium">
                          {item.quantity} × {formatCurrency(item.unit_price)}
                        </div>
                      </div>
                      <div className="font-bold text-zinc-950">
                        {formatCurrency(item.line_total)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-1.5 pt-2 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedBill.subtotal)}</span>
                </div>
                {selectedBill.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Discount</span>
                    <span>-{formatCurrency(selectedBill.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-zinc-950 pt-2 border-t border-zinc-200">
                  <span>Grand Total</span>
                  <span>{formatCurrency(selectedBill.total)}</span>
                </div>
              </div>

              {/* Payment Details */}
              <div className="p-3 rounded-xl bg-zinc-100 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-zinc-600">Payment Method:</span>
                  <span className="font-bold">{selectedBill.payment_method}</span>
                </div>
                {selectedBill.payment_method === 'CASH' && selectedBill.cash_received !== null && (
                  <>
                    <div className="flex justify-between text-zinc-600">
                      <span>Cash Received:</span>
                      <span>{formatCurrency(selectedBill.cash_received)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-900 font-bold">
                      <span>Change:</span>
                      <span>{formatCurrency(selectedBill.change_amount)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
              >
                <Printer size={15} />
                <span>Print Copy</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Bill Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-red-200 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <Ban size={22} />
              </div>
              <div>
                <h4 className="font-black text-base text-zinc-900">Cancel Bill {cancelTarget.bill_number_formatted}?</h4>
                <p className="text-xs text-zinc-500">Amount: {formatCurrency(cancelTarget.total)}</p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 leading-relaxed">
              This bill will remain in history as <strong className="text-red-600">CANCELLED</strong> for audit records, but will be excluded from all daily sales totals.
            </p>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Reason for Cancellation <span className="text-red-500">*</span>
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Customer changed order, payment cancelled"
                rows={3}
                className="w-full p-2.5 text-xs border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400"
              />
            </div>

            {cancelError && (
              <p className="text-xs text-red-600 font-medium">{cancelError}</p>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
                className="py-2.5 rounded-xl border border-zinc-300 text-zinc-700 hover:bg-zinc-100 font-bold text-xs"
              >
                Keep Bill
              </button>

              <button
                type="button"
                onClick={handleCancelConfirm}
                disabled={cancelling}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
