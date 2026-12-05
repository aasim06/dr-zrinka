"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Briefcase, Download, Feather, Home, Menu, RefreshCw, Share, Wifi, WifiOff, X } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { usePwa } from "@/components/providers/PwaProvider";
import { getUiCopy } from "@/data/translations";
import { localizePath, stripLocalePrefix } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function triggerHaptic() {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(6);
  }
}

function RouteProgressBar() {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    setNavigating(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (anchor.target === "_blank") return;
      try {
        const dest = new URL(anchor.href, window.location.href);
        if (dest.origin === window.location.origin && dest.pathname !== window.location.pathname) {
          setNavigating(true);
        }
      } catch {
        // Ignore malformed links
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  if (!navigating) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden bg-transparent">
      <div className="h-full w-2/3 animate-[progressSlide_900ms_ease-in-out_infinite] bg-gradient-to-r from-red via-gold to-red" />
    </div>
  );
}

function NetworkAndUpdateBanner() {
  const { locale } = useLocale();
  const copy = getUiCopy(locale).pwa;
  const { isOnline, justReconnected, updateWaiting, applyUpdate } = usePwa();

  if (isOnline && !justReconnected && !updateWaiting) return null;

  return (
    <div role="status" className="relative z-40 border-b border-gold/50 bg-ink px-4 py-2 text-center text-xs text-paper">
      {!isOnline && (
        <div className="inline-flex items-center gap-2">
          <WifiOff className="h-3.5 w-3.5 text-gold" />
          <span>{copy.offlineBanner}</span>
        </div>
      )}

      {isOnline && justReconnected && (
        <div className="inline-flex items-center gap-2">
          <Wifi className="h-3.5 w-3.5 text-gold" />
          <span>{copy.onlineBanner}</span>
        </div>
      )}

      {isOnline && !justReconnected && updateWaiting && (
        <div className="inline-flex items-center gap-3">
          <span>{copy.updateBanner}</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="inline-flex items-center gap-1 border border-gold/70 bg-gold px-2.5 py-0.5 text-[11px] font-medium text-[#17110a] hover:bg-gold-light"
          >
            <RefreshCw className="h-3 w-3" />
            <span>{copy.refreshBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
}

function MobileTabBar() {
  const pathname = usePathname() || "/";
  const currentPath = stripLocalePrefix(pathname);
  const { locale } = useLocale();
  const copy = getUiCopy(locale).pwa;

  const tabs = [
    { href: "/", label: copy.tabHome, icon: Home, match: ["/"] },
    {
      href: "/advisory",
      label: copy.tabAdvisory,
      icon: Briefcase,
      match: ["/advisory", "/private-advisory", "/executive-advisory"],
    },
    { href: "/book", label: copy.tabBook, icon: BookOpen, match: ["/book"] },
    { href: "/journal", label: copy.tabJournal, icon: Feather, match: ["/journal"] },
  ];

  const isTabActive = (href: string, prefixes: string[]) => {
    if (href === "/") return currentPath === "/";
    return prefixes.some((p) => currentPath === p || currentPath.startsWith(`${p}/`));
  };

  return (
    <nav
      aria-label="App navigation"
      className="fixed inset-x-0 bottom-0 z-30 select-none border-t border-line bg-[#f8f6f3]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(22,19,18,0.08)] backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isTabActive(tab.href, tab.match);
          return (
            <Link
              key={tab.href}
              href={localizePath(tab.href, locale)}
              onClick={triggerHaptic}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium tracking-[0.06em] uppercase transition-colors active:scale-95",
                active ? "text-red" : "text-muted hover:text-ink"
              )}
            >
              {active && <span aria-hidden className="absolute top-0 h-[2px] w-8 bg-gold" />}
              <Icon className={cn("h-[18px] w-[18px]", active && "text-red")} strokeWidth={active ? 2.1 : 1.7} />
              <span>{tab.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => {
            triggerHaptic();
            window.dispatchEvent(new CustomEvent("zrinka:open-nav"));
          }}
          className="relative flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium tracking-[0.06em] text-muted uppercase transition-colors hover:text-ink active:scale-95"
        >
          <Menu className="h-[18px] w-[18px]" strokeWidth={1.7} />
          <span>{copy.tabMenu}</span>
        </button>
      </div>
    </nav>
  );
}

function PwaInstallBanner() {
  const { locale } = useLocale();
  const copy = getUiCopy(locale).pwa;
  const { isIOS, showInstallBanner, showIosGuide, triggerInstall, dismissInstall, closeIosGuide } = usePwa();

  return (
    <>
      {showInstallBanner && (
        <aside
          aria-label={copy.installTitle}
          className="fixed bottom-[calc(132px+env(safe-area-inset-bottom))] left-4 right-4 z-30 border border-line border-t-[3px] border-t-gold bg-ink p-4 text-paper shadow-[0_18px_48px_rgba(22,19,18,0.34)] sm:bottom-6 sm:left-6 sm:right-auto sm:w-[360px]"
        >
          <div className="flex items-start gap-3.5">
            <img
              src="/icons/icon-192x192.png"
              alt="Dr. Zrinka App Icon"
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-xl border border-gold/60 bg-paper object-cover"
            />
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-medium tracking-[0.14em] text-gold-soft uppercase">
                {copy.installEyebrow}
              </span>
              <h3 className="mt-0.5 font-serif text-[19px] font-medium leading-tight text-white">
                {copy.installTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#d6cec8]">{copy.installBody}</p>
            </div>
            <button
              type="button"
              onClick={dismissInstall}
              aria-label={copy.dismissBtn}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-[#b7aea6] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3.5 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={dismissInstall}
              className="px-2 py-1.5 text-xs text-[#c7beb7] hover:text-white"
            >
              {copy.dismissBtn}
            </button>
            <button
              type="button"
              onClick={triggerInstall}
              className="inline-flex items-center gap-1.5 border border-gold bg-gold px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-[#17110a] transition-colors hover:bg-gold-light"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isIOS ? copy.iosInstallBtn : copy.installBtn}</span>
            </button>
          </div>
        </aside>
      )}

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.iosGuideTitle}
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-4 backdrop-blur-[2px] sm:items-center"
        >
          <div className="w-full max-w-[380px] border border-line border-t-[3px] border-t-gold bg-paper p-6 text-ink shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="block text-[10px] font-medium tracking-[0.14em] text-red uppercase">
                  iPhone &amp; iPad
                </span>
                <h3 className="mt-1 font-serif text-2xl font-medium">{copy.iosGuideTitle}</h3>
              </div>
              <button
                type="button"
                onClick={closeIosGuide}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center border border-line bg-white text-muted hover:border-gold hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 border-t border-line pt-4 text-sm text-ink">
              <li className="flex items-start gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center border border-gold bg-white font-serif text-sm font-semibold text-red">
                  1
                </span>
                <span className="leading-relaxed">
                  {copy.iosStep1} <Share className="ml-1 inline h-4 w-4 text-red" />
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center border border-gold bg-white font-serif text-sm font-semibold text-red">
                  2
                </span>
                <span className="leading-relaxed">{copy.iosStep2}</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={closeIosGuide}
              className="mt-6 w-full bg-ink px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-paper uppercase hover:bg-red"
            >
              {copy.iosClose}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function TopStatusBanners() {
  return (
    <>
      <RouteProgressBar />
      <NetworkAndUpdateBanner />
    </>
  );
}

export function AppShellEnhancements() {
  return (
    <>
      <MobileTabBar />
      <PwaInstallBanner />
    </>
  );
}
