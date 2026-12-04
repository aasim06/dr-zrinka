"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Marquee } from "@/components/ui/marquee";
import { getUiCopy } from "@/data/translations";
import { DEFAULT_INSTITUTIONS, type InstitutionLogo } from "@/data/institutions";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/providers/LocaleProvider";

function computeOpticalWidth(nw: number, nh: number, src: string): number | null {
  if (!nw || !nh) return null;
  const ar = nw / nh;
  const targetArea = 5000;
  const height = Math.max(18, Math.min(54, Math.sqrt(targetArea / ar)));
  let width = Math.min(210, height * ar);

  // Keep small raster marks at or below native resolution so they remain sharp.
  const isSvg = /\.svg($|\?)/i.test(src);
  if (!isSvg && nw <= 220 && width > nw) {
    width = nw;
  }

  return Math.round(width);
}

function InstitutionMark({ item }: { item: InstitutionLogo }) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [opticalWidth, setOpticalWidth] = useState<number | null>(null);

  const syncSize = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    const next = computeOpticalWidth(img.naturalWidth, img.naturalHeight, item.logoUrl);
    if (next) setOpticalWidth(next);
  }, [item.logoUrl]);

  useEffect(() => {
    setOpticalWidth(null);
    if (imgRef.current?.complete) {
      syncSize();
    }
  }, [syncSize]);

  if (!item.logoUrl) {
    return (
      <span className="shrink-0 whitespace-nowrap font-serif text-[21px] font-medium leading-tight text-[#6d655e]">
        {item.name}
      </span>
    );
  }

  return (
    <div className="flex h-16 shrink-0 items-center justify-center px-2">
      <img
        ref={imgRef}
        src={item.logoUrl}
        alt={item.name}
        title={item.name}
        onLoad={syncSize}
        style={opticalWidth ? { width: `${opticalWidth}px`, height: "auto" } : undefined}
        className={cn(
          "max-h-14 select-none object-contain opacity-80 mix-blend-multiply grayscale transition-opacity duration-300 hover:opacity-100",
          !opticalWidth && "h-auto w-auto max-h-11 max-w-[185px]"
        )}
      />
    </div>
  );
}

export function TrustedBy({
  institutions,
}: {
  institutions?: InstitutionLogo[];
}) {
  const { locale } = useLocale();
  const copy = getUiCopy(locale).home;
  const list = institutions && institutions.length > 0 ? institutions : DEFAULT_INSTITUTIONS;
  const splitRows = list.length > 4;
  const midpoint = Math.ceil(list.length / 2);
  const firstRow = splitRows ? list.slice(0, midpoint) : list;
  const secondRow = splitRows ? list.slice(midpoint) : [];

  return (
    <section className="border-y border-line bg-white py-[72px] md:py-[88px]">
      <Container>
        <Heading level={2} className="text-center !text-[clamp(26px,3vw,36px)]">
          {copy.trustedHeading}
        </Heading>
        <div className="mx-auto mt-5 h-px w-12 bg-gold" />

        <div className="relative mt-12 flex w-full flex-col items-center justify-center gap-3 overflow-hidden">
          <Marquee pauseOnHover className="[--duration:30s] [--gap:2.5rem] md:[--gap:3.5rem]">
            {firstRow.map((item) => (
              <InstitutionMark key={`row1-${item.name}`} item={item} />
            ))}
          </Marquee>
          {secondRow.length > 0 && (
            <Marquee reverse pauseOnHover className="[--duration:30s] [--gap:2.5rem] md:[--gap:3.5rem]">
              {secondRow.map((item) => (
                <InstitutionMark key={`row2-${item.name}`} item={item} />
              ))}
            </Marquee>
          )}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white sm:w-28 md:w-36" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white sm:w-28 md:w-36" />
        </div>
      </Container>
    </section>
  );
}
