"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PwaContextValue = {
  isStandalone: boolean;
  isIOS: boolean;
  isOnline: boolean;
  justReconnected: boolean;
  canOfferInstall: boolean;
  showInstallBanner: boolean;
  showIosGuide: boolean;
  updateWaiting: boolean;
  triggerInstall: () => Promise<void>;
  dismissInstall: () => void;
  openIosGuide: () => void;
  closeIosGuide: () => void;
  applyUpdate: () => void;
};

const PwaContext = createContext<PwaContextValue | null>(null);
const DISMISS_KEY = "zrinka_pwa_install_dismissed_until";
const DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    nav.standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isAppleTouch = /iPhone|iPad|iPod/i.test(ua);
  const isIpadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return isAppleTouch || isIpadOs;
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [justReconnected, setJustReconnected] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [bannerEligible, setBannerEligible] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    setIsStandalone(detectStandalone());
    setIsIOS(detectIOS());
    setIsOnline(navigator.onLine);

    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) || "0");
      setDismissed(Date.now() < until);
    } catch {
      setDismissed(false);
    }

    const mq = window.matchMedia("(display-mode: standalone)");
    const onModeChange = () => setIsStandalone(detectStandalone());
    mq.addEventListener("change", onModeChange);

    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    const handleOffline = () => {
      setIsOnline(false);
      setJustReconnected(false);
    };
    const handleOnline = () => {
      setIsOnline(true);
      setJustReconnected(true);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => setJustReconnected(false), 3200);
    };
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setShowIosGuide(false);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    // Delay subtle install banner slightly so first impression stays uncluttered
    const engageTimer = setTimeout(() => setBannerEligible(true), 6500);

    // Register Service Worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((registration) => {
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
          }
          registration.addEventListener("updatefound", () => {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (installing.state === "installed" && navigator.serviceWorker.controller) {
                setWaitingWorker(installing);
              }
            });
          });
        })
        .catch(() => {
          // Graceful no-op in unsupported environments
        });
    }

    return () => {
      mq.removeEventListener("change", onModeChange);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
      clearTimeout(engageTimer);
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  const dismissInstall = useCallback(() => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_TTL_MS));
    } catch {
      // Ignore storage failures
    }
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice.catch(() => ({ outcome: "dismissed" as const }));
      setDeferredPrompt(null);
      if (choice.outcome === "accepted") {
        setDismissed(true);
      }
      return;
    }
    if (isIOS) {
      setShowIosGuide(true);
    }
  }, [deferredPrompt, isIOS]);

  const applyUpdate = useCallback(() => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    setWaitingWorker(null);
    window.location.reload();
  }, [waitingWorker]);

  const canOfferInstall = !isStandalone && (Boolean(deferredPrompt) || isIOS);
  const showInstallBanner = canOfferInstall && bannerEligible && !dismissed;

  return (
    <PwaContext.Provider
      value={{
        isStandalone,
        isIOS,
        isOnline,
        justReconnected,
        canOfferInstall,
        showInstallBanner,
        showIosGuide,
        updateWaiting: Boolean(waitingWorker),
        triggerInstall,
        dismissInstall,
        openIosGuide: () => setShowIosGuide(true),
        closeIosGuide: () => setShowIosGuide(false),
        applyUpdate,
      }}
    >
      {children}
    </PwaContext.Provider>
  );
}

export function usePwa(): PwaContextValue {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error("usePwa must be used inside PwaProvider");
  }
  return ctx;
}
