import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Calendar, 
  TrendingUp, 
  Receipt, 
  Banknote, 
  QrCode, 
  AlertTriangle, 
  Loader2, 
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

export const Reports = () => {
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState(getTodayDateString());

  const [report, setReport] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const [salesRes, topRes] = await Promise.all([
        api.getSalesReport({ from_date: fromDate, to_date: toDate }),
        api.getTopProductsReport({ from_date: fromDate, to_date: toDate })
      ]);
      setReport(salesRes);
      setTopProducts(topRes.top_products || []);
    } catch (err) {
      setError(err.message || 'Failed to generate reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [fromDate, toDate]);

  const applyPreset = (preset) => {
    const today = getTodayDateString();
    if (preset === 'today') {
      setFromDate(today);
      setToDate(today);
    } else if (preset === 'yesterday') {
      const yest = getYesterdayDateString();
      setFromDate(yest);
      setToDate(yest);
    } else if (preset === 'week') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      setFromDate(d.toISOString().split('T')[0]);
      setToDate(today);
    } else if (preset === 'month') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      setFromDate(d.toISOString().split('T')[0]);
      setToDate(today);
    }
  };

  return (
    <AppLayout title="Sales Reports">
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Date Presets & Custom Selector */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base sm:text-lg text-zinc-900 leading-tight">
              Periodic Sales & Performance
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Select date ranges to analyze revenue, orders, and payment methods.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => applyPreset('today')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
            >
              Today
            </button>
            <button
              onClick={() => applyPreset('yesterday')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
            >
              Yesterday
            </button>
            <button
              onClick={() => applyPreset('week')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
            >
              Last 7 Days
            </button>
            <button
              onClick={() => applyPreset('month')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
            >
              Last 30 Days
            </button>

            <div className="flex items-center gap-1.5 text-xs bg-zinc-50 p-1 border border-zinc-200 rounded-xl">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="px-2 py-1 text-xs font-semibold bg-transparent border-0 outline-none text-zinc-800"
              />
              <span className="text-zinc-400 font-bold">to</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="px-2 py-1 text-xs font-semibold bg-transparent border-0 outline-none text-zinc-800"
              />
            </div>

            <button
              onClick={fetchReports}
              className="p-2 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 rounded-xl"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center text-zinc-400 gap-2">
            <Loader2 size={32} className="animate-spin text-brand-yellow" />
            <p className="text-sm font-medium">Generating sales reports...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-600 bg-red-50 rounded-2xl border border-red-200">
            <p className="font-bold mb-1">Error loading report</p>
            <p className="text-xs">{error}</p>
          </div>
        ) : report ? (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-zinc-200/90 shadow-sm">
                <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <span>Total Revenue</span>
                  <TrendingUp size={18} className="text-amber-600" />
                </div>
                <div className="mt-2">
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900">
                    {formatCurrency(report.total_sales)}
                  </span>
                  <p className="text-[11px] text-zinc-400 mt-0.5">{report.total_bills} bills</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-zinc-200/90 shadow-sm">
                <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <span>Cash Revenue</span>
                  <Banknote size={18} className="text-emerald-600" />
                </div>
                <div className="mt-2">
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900">
                    {formatCurrency(report.cash_sales)}
                  </span>
                  <p className="text-[11px] text-zinc-400 mt-0.5">collected in cash</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-zinc-200/90 shadow-sm">
                <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <span>UPI Revenue</span>
                  <QrCode size={18} className="text-purple-600" />
                </div>
                <div className="mt-2">
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900">
                    {formatCurrency(report.upi_sales)}
                  </span>
                  <p className="text-[11px] text-zinc-400 mt-0.5">collected digitally</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-zinc-200/90 shadow-sm">
                <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <span>Avg Order Value</span>
                  <Receipt size={18} className="text-blue-600" />
                </div>
                <div className="mt-2">
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900">
                    {formatCurrency(report.average_bill)}
                  </span>
                  <p className="text-[11px] text-zinc-400 mt-0.5">per completed bill</p>
                </div>
              </div>
            </div>

            {/* Daily Breakdown Table */}
            <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-200">
                <h4 className="font-bold text-base text-zinc-900">Day-by-Day Sales Breakdown</h4>
              </div>

              {report.daily_breakdown && report.daily_breakdown.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-zinc-50 text-zinc-500 uppercase font-semibold text-xs border-b border-zinc-200">
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3 text-center">Bills Count</th>
                        <th className="px-5 py-3 text-right">Cash</th>
                        <th className="px-5 py-3 text-right">UPI</th>
                        <th className="px-5 py-3 text-right">Total Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/80">
                      {report.daily_breakdown.map((row, idx) => (
                        <tr key={idx} className="hover:bg-zinc-50/80 transition-colors">
                          <td className="px-5 py-3 font-semibold text-zinc-900">
                            {formatDateDisplay(row.date)}
                          </td>
                          <td className="px-5 py-3 text-center font-bold text-zinc-600">
                            {row.bills_count}
                          </td>
                          <td className="px-5 py-3 text-right text-emerald-700 font-semibold">
                            {formatCurrency(row.cash_total)}
                          </td>
                          <td className="px-5 py-3 text-right text-purple-700 font-semibold">
                            {formatCurrency(row.upi_total)}
                          </td>
                          <td className="px-5 py-3 text-right font-black text-zinc-950">
                            {formatCurrency(row.daily_total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-zinc-400">
                  <p className="font-medium text-sm text-zinc-600">No completed orders in this date range</p>
                </div>
              )}
            </div>

            {/* Top Products Across Period */}
            <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-200">
                <h4 className="font-bold text-base text-zinc-900">Top Selling Products in Selected Period</h4>
              </div>

              {topProducts.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-zinc-50 text-zinc-500 uppercase font-semibold text-xs border-b border-zinc-200">
                        <th className="px-5 py-3">#</th>
                        <th className="px-5 py-3">Product Name</th>
                        <th className="px-5 py-3 text-center">Total Quantity Sold</th>
                        <th className="px-5 py-3 text-right">Total Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/80">
                      {topProducts.map((prod, idx) => (
                        <tr key={idx} className="hover:bg-zinc-50/80 transition-colors">
                          <td className="px-5 py-3 font-mono text-xs text-zinc-400 font-bold">{idx + 1}</td>
                          <td className="px-5 py-3 font-bold text-zinc-900">{prod.name}</td>
                          <td className="px-5 py-3 text-center">
                            <span className="inline-block px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-bold text-xs">
                              {prod.quantity_sold} sold
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right font-black text-zinc-950">
                            {formatCurrency(prod.total_revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-zinc-400">
                  <p className="font-medium text-sm text-zinc-600">No products sold in this period</p>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </AppLayout>
  );
};
