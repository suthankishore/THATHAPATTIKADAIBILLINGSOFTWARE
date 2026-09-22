import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { PWAInstallModal } from './PWAInstallModal';

export const AppLayout = ({ children, title = "POS / Billing", onToggleMobileCart }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isStandalone, installApp, showIOSModal, setShowIOSModal } = usePWAInstall();

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col lg:flex-row">
      {/* Sidebar (with mobile-only install action inside hamburger menu) */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        isStandalone={isStandalone}
        onInstallApp={installApp}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Header 
          title={title} 
          onOpenMenu={() => setIsSidebarOpen(true)} 
          onToggleMobileCart={onToggleMobileCart}
          isStandalone={isStandalone}
          onInstallApp={installApp}
        />
        <main className="flex-1 p-3 md:p-6 overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* Shared PWA Install Instructions Modal */}
      <PWAInstallModal isOpen={showIOSModal} onClose={() => setShowIOSModal(false)} />
    </div>
  );
};
