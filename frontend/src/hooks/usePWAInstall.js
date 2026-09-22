import { useState, useEffect, useCallback } from 'react';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(() => {
    if (typeof window !== 'undefined' && window.deferredPWAInstallPrompt) {
      return window.deferredPWAInstallPrompt;
    }
    return null;
  });
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [swRegistered, setSwRegistered] = useState(false);

  useEffect(() => {
    // 1. Check if running in standalone mode (already installed PWA)
    const checkStandalone = () => {
      const isStandaloneMode = 
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true ||
        document.referrer.includes('android-app://');
      setIsStandalone(Boolean(isStandaloneMode));
    };

    checkStandalone();

    // 2. Check if device is iOS Safari
    const checkIOS = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isApple = /iphone|ipad|ipod/.test(userAgent) || 
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const isSafari = /safari/.test(userAgent) && !/chrome|crios|fxios/.test(userAgent);
      setIsIOS(Boolean(isApple && isSafari));
    };

    checkIOS();

    // 3. Pick up globally cached beforeinstallprompt event if ready
    if (typeof window !== 'undefined' && window.deferredPWAInstallPrompt) {
      setDeferredPrompt(window.deferredPWAInstallPrompt);
    }

    // 4. Listeners for native beforeinstallprompt
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.deferredPWAInstallPrompt = e;
      setDeferredPrompt(e);
      console.log('[usePWAInstall] Native beforeinstallprompt captured');
    };

    const handleCustomPromptReady = (e) => {
      const prompt = e.detail || window.deferredPWAInstallPrompt;
      if (prompt) {
        setDeferredPrompt(prompt);
        console.log('[usePWAInstall] Early beforeinstallprompt synced');
      }
    };

    // 5. Listener for successful install
    const handleAppInstalled = () => {
      window.deferredPWAInstallPrompt = null;
      setDeferredPrompt(null);
      setIsStandalone(true);
      setShowIOSModal(false);
      console.log('[usePWAInstall] PWA was installed, hiding install button');
    };

    // 6. Online/Offline tracking
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // 7. Check service worker status
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        setSwRegistered(Boolean(reg));
      });
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('tpk-beforeinstallprompt', handleCustomPromptReady);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('tpk-appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const mediaMatcher = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e) => setIsStandalone(e.matches);
    mediaMatcher.addEventListener('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('tpk-beforeinstallprompt', handleCustomPromptReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('tpk-appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      mediaMatcher.removeEventListener('change', handleDisplayModeChange);
    };
  }, []);

  const installApp = useCallback(async () => {
    let promptEvent = deferredPrompt || (typeof window !== 'undefined' ? window.deferredPWAInstallPrompt : null);

    // If prompt is not yet stashed, briefly check if beforeinstallprompt is in-flight
    if (!promptEvent && typeof window !== 'undefined') {
      promptEvent = await new Promise((resolve) => {
        let finished = false;
        const complete = (val) => {
          if (finished) return;
          finished = true;
          window.removeEventListener('beforeinstallprompt', onNative);
          window.removeEventListener('tpk-beforeinstallprompt', onCustom);
          resolve(val || window.deferredPWAInstallPrompt || null);
        };
        const onNative = (e) => complete(e);
        const onCustom = (e) => complete(e.detail);

        window.addEventListener('beforeinstallprompt', onNative, { once: true });
        window.addEventListener('tpk-beforeinstallprompt', onCustom, { once: true });
        setTimeout(() => complete(window.deferredPWAInstallPrompt || null), 250);
      });
    }

    if (promptEvent) {
      // Direct native browser install prompt (Chrome, Edge, Chromium)
      try {
        console.log('[PWA] Directly calling native prompt()...');
        promptEvent.prompt();
        const choiceResult = await promptEvent.userChoice;
        console.log('[PWA] User choice outcome:', choiceResult?.outcome);

        if (choiceResult && choiceResult.outcome === 'accepted') {
          window.deferredPWAInstallPrompt = null;
          setDeferredPrompt(null);
          setIsStandalone(true);
        }
        // Explicitly ensure fallback modal is NEVER shown when native prompt is available
        setShowIOSModal(false);
        return choiceResult?.outcome;
      } catch (err) {
        console.warn('[PWA] Native prompt invocation error:', err);
        setShowIOSModal(true);
        return 'guide';
      }
    } else {
      // Browser genuinely does not support beforeinstallprompt: show instructional fallback
      console.log('[PWA] Native prompt genuinely unavailable, showing fallback instruction modal');
      setShowIOSModal(true);
      return 'guide';
    }
  }, [deferredPrompt]);

  const updateAppShell = useCallback(async () => {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update();
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        window.location.reload();
      }
    }
  }, []);

  return {
    isInstallable: !isStandalone,
    hasNativePrompt: Boolean(deferredPrompt || (typeof window !== 'undefined' && window.deferredPWAInstallPrompt)),
    isStandalone,
    isIOS,
    showIOSModal,
    setShowIOSModal,
    isOnline,
    swRegistered,
    installApp,
    updateAppShell
  };
}
