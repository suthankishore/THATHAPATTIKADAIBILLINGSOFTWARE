import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Store, 
  Receipt, 
  Lock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Save,
  Smartphone,
  Download,
  RefreshCw,
  Wifi,
  WifiOff
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { api } from '../services/api';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallModal } from '../components/layout/PWAInstallModal';

export const Settings = () => {
  const { 
    isInstallable, 
    isStandalone, 
    isOnline, 
    swRegistered, 
    installApp, 
    updateAppShell, 
    showIOSModal, 
    setShowIOSModal 
  } = usePWAInstall();
  const [settings, setSettings] = useState({
    shop_name: 'Thatha Patti Kadai',
    tagline: 'சாப்பிடலாம் வாங்க',
    address: 'No. 12, South Street, Madurai, Tamil Nadu',
    phone: '+91 98765 43210',
    bill_prefix: 'TPK-',
    receipt_footer: 'Thank you for dining with us! Visit again!',
    upi_id: 'thathapattikadai@upi'
  });
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState(null);
  const [pwdError, setPwdError] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.getSettings();
        if (res.settings) {
          setSettings(res.settings);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await api.updateSettings(settings);
      setSuccessMsg('Shop settings updated successfully!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update settings.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setPwdError('Please enter current and new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setPwdError('Password must be at least 6 characters.');
      return;
    }

    setPwdLoading(true);
    setPwdSuccess(null);
    setPwdError(null);

    try {
      await api.changePassword(currentPassword, newPassword);
      setPwdSuccess('Admin password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPwdSuccess(null), 4000);
    } catch (err) {
      setPwdError(err.message || 'Failed to change password.');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <AppLayout title="Settings">
      <div className="space-y-6 max-w-4xl mx-auto pb-10">
        {/* Branding Preview Header */}
        <div className="bg-zinc-950 text-white p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col sm:flex-row items-center gap-5">
          <img
            src="/logo.png"
            alt="Thatha Patti Kadai Logo"
            className="w-20 h-20 rounded-full object-cover ring-4 ring-brand-yellow shadow-brand"
          />
          <div className="text-center sm:text-left">
            <h3 className="text-xl font-black text-white">தாத்தா பாட்டி கடை</h3>
            <p className="text-sm font-bold text-brand-yellow">Thatha Patti Kadai POS</p>
            <p className="text-xs text-zinc-400 mt-1">
              Yellow & Black Theme • Touch Counter POS System
            </p>
          </div>
        </div>

        {/* Shop Settings Form */}
        <div className="bg-white rounded-3xl border border-zinc-200/90 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center gap-2.5 bg-zinc-50/50">
            <Store size={19} className="text-amber-600" />
            <h4 className="font-bold text-base text-zinc-900">Shop Information & Receipt Details</h4>
          </div>

          <form onSubmit={handleSaveSettings} className="p-6 space-y-4">
            {successMsg && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={16} className="text-red-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Shop Name
                </label>
                <input
                  type="text"
                  value={settings.shop_name}
                  onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Tagline (Tamil / English)
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  UPI ID for QR Payments
                </label>
                <input
                  type="text"
                  value={settings.upi_id}
                  onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Address (Printed on receipts)
                </label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Bill Number Prefix
                </label>
                <input
                  type="text"
                  value={settings.bill_prefix}
                  onChange={(e) => setSettings({ ...settings, bill_prefix: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Receipt Footer Message
                </label>
                <input
                  type="text"
                  value={settings.receipt_footer}
                  onChange={(e) => setSettings({ ...settings, receipt_footer: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                />
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="submit"
                disabled={saveLoading}
                className="flex items-center gap-2 px-6 py-3 bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 font-black text-sm rounded-xl shadow-brand ring-1 ring-yellow-400 transition-all active:scale-95 disabled:opacity-50"
              >
                <Save size={17} />
                <span>{saveLoading ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Change Admin Password */}
        <div className="bg-white rounded-3xl border border-zinc-200/90 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center gap-2.5 bg-zinc-50/50">
            <Lock size={19} className="text-amber-600" />
            <h4 className="font-bold text-base text-zinc-900">Change Admin Password</h4>
          </div>

          <form onSubmit={handleChangePassword} className="p-6 space-y-4">
            {pwdSuccess && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{pwdSuccess}</span>
              </div>
            )}
            {pwdError && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={16} className="text-red-600 shrink-0" />
                <span>{pwdError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-brand-yellow outline-none"
                />
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="submit"
                disabled={pwdLoading}
                className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl shadow transition-all active:scale-95 disabled:opacity-50"
              >
                {pwdLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>

        {/* Progressive Web App (PWA) & Device Settings */}
        <div className="bg-white rounded-3xl border border-zinc-200/90 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/50">
            <div className="flex items-center gap-2.5">
              <Smartphone size={19} className="text-amber-600" />
              <h4 className="font-bold text-base text-zinc-900">Progressive Web App (PWA)</h4>
            </div>
            <div className="flex items-center gap-2">
              {isOnline ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                  <Wifi size={13} />
                  <span>Online</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  <WifiOff size={13} />
                  <span>Offline Mode</span>
                </span>
              )}
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-1">
                  Display Mode
                </span>
                <span className="font-bold text-sm text-zinc-900 flex items-center gap-1.5">
                  {isStandalone ? (
                    <>
                      <CheckCircle2 size={16} className="text-emerald-600" />
                      <span>Standalone App</span>
                    </>
                  ) : (
                    <span className="text-zinc-700">Browser Window</span>
                  )}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-1">
                  Service Worker Cache
                </span>
                <span className="font-bold text-sm text-zinc-900 flex items-center gap-1.5">
                  {swRegistered ? (
                    <>
                      <CheckCircle2 size={16} className="text-emerald-600" />
                      <span>Active & Pre-cached</span>
                    </>
                  ) : (
                    <span className="text-amber-600">Registering...</span>
                  )}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-1">
                  Branding Theme
                </span>
                <span className="font-bold text-sm text-zinc-900 flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#F5BE18] ring-1 ring-black/20" />
                  <span>Yellow + Black (#121212)</span>
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {isInstallable && !isStandalone && (
                <button
                  type="button"
                  onClick={installApp}
                  className="flex items-center gap-2 px-5 py-2.5 bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 font-bold text-xs rounded-xl shadow-brand ring-1 ring-yellow-400 transition-all active:scale-95"
                >
                  <Download size={15} className="stroke-[2.5]" />
                  <span>Install App to Home Screen</span>
                </button>
              )}

              <button
                type="button"
                onClick={updateAppShell}
                className="flex items-center gap-2 px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-xs rounded-xl border border-zinc-300 transition-all active:scale-95"
              >
                <RefreshCw size={14} />
                <span>Reload App Cache</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <PWAInstallModal isOpen={showIOSModal} onClose={() => setShowIOSModal(false)} />
    </AppLayout>
  );
};
