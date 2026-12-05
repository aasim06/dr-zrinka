"use client";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Eyebrow, Heading } from "@/components/ui/Heading";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/components/providers/LocaleProvider";
import { getUiCopy } from "@/data/translations";
import { localizePath } from "@/lib/i18n";

export function OfflineView() {
  const { locale } = useLocale();
  const copy = getUiCopy(locale);
  const pwa = copy.pwa;

  const quickRoutes = [
    { href: "/", label: copy.nav.home },
    { href: "/advisory", label: copy.nav.workWithMe },
    { href: "/book", label: copy.nav.book },
    { href: "/journal", label: copy.nav.journal },
    { href: "/events", label: copy.nav.events },
  ];

  return (
    <section className="bg-paper pb-24 pt-16 md:py-28">
      <Container className="max-w-[760px] text-center">
        <img
          src="/images/red-hat-silhouette.png"
          alt="Dr. Zrinka K. Fidermuc Maler"
          width={96}
          height={96}
          className="mx-auto mb-6 h-24 w-24 object-contain mix-blend-multiply"
        />
        <Eyebrow tone="red" className="mb-3">{pwa.offlineEyebrow}</Eyebrow>
        <Heading level={1} className="!text-[clamp(34px,4.5vw,52px)]">
          {pwa.offlineTitle}
        </Heading>
        <p className="mx-auto mt-5 max-w-[560px] text-muted">{pwa.offlineBody}</p>

        <div className="mt-9 flex justify-center">
          <Button
            type="button"
            variant="secondary"
            onClick={() => window.location.reload()}
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              <span>{pwa.offlineRetry}</span>
            </span>
          </Button>
        </div>

        <div className="mt-14 border-t border-line pt-10">
          <p className="mb-5 text-xs font-medium tracking-[0.14em] text-muted uppercase">
            {pwa.offlineCachedHeading}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {quickRoutes.map((route) => (
              <Link
                key={route.href}
                href={localizePath(route.href, locale)}
                className="border border-line bg-white px-4 py-2.5 text-xs font-medium tracking-[0.06em] text-ink transition-colors hover:border-gold hover:text-red"
              >
                {route.label}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
