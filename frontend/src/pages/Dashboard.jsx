import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  TrendingUp, 
  Receipt, 
  Banknote, 
  QrCode, 
  ShoppingBag, 
  Calculator, 
  Loader2, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { 
  formatCurrency, 
  formatDateDisplay, 
  getTodayDateString, 
  getYesterdayDateString 
} from '../utils/formatters';
import { api } from '../services/api';

export const Dashboard = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async (date) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getDashboard(date);
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(selectedDate);
  }, [selectedDate]);

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
  };

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Top Date Selection Bar */}
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-900 leading-tight">
                Sales Overview for {formatDateDisplay(selectedDate)}
              </h3>
              <p className="text-xs text-zinc-500">
                All metrics below update live based on the selected date
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleDateChange(getTodayDateString())}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedDate === getTodayDateString()
                  ? 'bg-brand-yellow text-zinc-950 shadow-sm'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => handleDateChange(getYesterdayDateString())}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedDate === getYesterdayDateString()
                  ? 'bg-brand-yellow text-zinc-950 shadow-sm'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              Yesterday
            </button>
            <div className="relative">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold bg-zinc-100 border border-zinc-300 rounded-xl text-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-yellow"
              />
            </div>
            <button
              onClick={() => fetchDashboardData(selectedDate)}
              title="Refresh"
              className="p-2 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 rounded-xl transition-colors"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center text-zinc-400 gap-2">
            <Loader2 size={32} className="animate-spin text-brand-yellow" />
            <p className="text-sm font-medium">Computing daily sales report...</p>
          </div>
        ) : error ? (
          <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-center text-red-700">
            <p className="font-bold text-sm mb-1">Failed to load dashboard data</p>
            <p className="text-xs mb-3">{error}</p>
            <button
              onClick={() => fetchDashboardData(selectedDate)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow"
            >
              Retry
            </button>
          </div>
        ) : data ? (
          <>
            {/* Metric Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Sales */}
              <div className="bg-white p-5 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    Total Sales
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <TrendingUp size={19} />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
                    {formatCurrency(data.total_sales)}
                  </span>
                  <p className="text-[11px] text-zinc-400 mt-0.5">from completed bills</p>
                </div>
              </div>

              {/* Total Bills */}
              <div className="bg-white p-5 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    Bills / Orders
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Receipt size={19} />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
                    {data.total_bills}
                  </span>
                  <p className="text-[11px] text-zinc-400 mt-0.5">counter orders</p>
                </div>
              </div>

              {/* Cash Sales */}
              <div className="bg-white p-5 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    Cash Sales
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Banknote size={19} />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
                    {formatCurrency(data.cash_sales)}
                  </span>
                  <p className="text-[11px] text-zinc-400 mt-0.5">collected in cash</p>
                </div>
              </div>

              {/* UPI Sales */}
              <div className="bg-white p-5 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    UPI Sales
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <QrCode size={19} />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
                    {formatCurrency(data.upi_sales)}
                  </span>
                  <p className="text-[11px] text-zinc-400 mt-0.5">collected via digital UPI</p>
                </div>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-zinc-200/90 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0">
                  <Calculator size={24} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-500">Average Bill Value</p>
                  <p className="text-xl font-bold text-zinc-900">{formatCurrency(data.average_bill)}</p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-zinc-200/90 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0">
                  <ShoppingBag size={24} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-500">Total Customer Orders</p>
                  <p className="text-xl font-bold text-zinc-900">{data.total_orders}</p>
                </div>
              </div>
            </div>

            {/* Top Selling Products */}
            <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-base text-zinc-900">Top Selling Products</h4>
                  <p className="text-xs text-zinc-500">Calculated from bill items sold on {formatDateDisplay(selectedDate)}</p>
                </div>
              </div>

              {data.top_selling_products && data.top_selling_products.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-zinc-50 text-zinc-500 text-xs uppercase font-semibold border-b border-zinc-200">
                        <th className="px-5 py-3">#</th>
                        <th className="px-5 py-3">Product Name</th>
                        <th className="px-5 py-3 text-center">Quantity Sold</th>
                        <th className="px-5 py-3 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/80">
                      {data.top_selling_products.map((item, idx) => (
                        <tr key={idx} className="hover:bg-zinc-50/80 transition-colors">
                          <td className="px-5 py-3 font-mono text-xs text-zinc-400 font-bold">{idx + 1}</td>
                          <td className="px-5 py-3 font-bold text-zinc-900">{item.name}</td>
                          <td className="px-5 py-3 text-center">
                            <span className="inline-block px-2.5 py-1 bg-amber-100 text-amber-900 rounded-lg font-bold text-xs">
                              {item.quantity_sold} sold
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right font-black text-zinc-900">
                            {formatCurrency(item.total_revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-zinc-400">
                  <p className="font-medium text-sm text-zinc-600">No items sold on this date</p>
                  <p className="text-xs mt-1">Complete a bill to see product sales ranking here.</p>
                </div>
              )}
            </div>

            {/* Cancelled Bills Audit Box */}
            {data.cancelled_summary && data.cancelled_summary.count > 0 && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle size={20} className="text-red-600 shrink-0" />
                  <div>
                    <h5 className="font-bold text-sm">
                      {data.cancelled_summary.count} Cancelled Bill{data.cancelled_summary.count > 1 ? 's' : ''} on this date
                    </h5>
                    <p className="text-xs text-red-700">
                      Total voided value: {formatCurrency(data.cancelled_summary.amount)} (excluded from sales totals above)
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </AppLayout>
  );
};
