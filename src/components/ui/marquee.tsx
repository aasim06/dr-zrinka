import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  /** Optional CSS class name to apply custom styles. */
  className?: string;
  /** Whether to reverse the animation direction. */
  reverse?: boolean;
  /** Whether to pause the animation on hover. */
  pauseOnHover?: boolean;
  /** Content to be scrolled inside the marquee. */
  children: ReactNode;
  /** Whether to scroll vertically instead of horizontally. */
  vertical?: boolean;
  /** Number of times to repeat the children elements for seamless looping. */
  repeat?: number;
}

/** Magic UI seamless infinite marquee container. */
export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}: MarqueeProps) {
  return (
    <div
      {...props}
      className={cn(
        "group flex w-full overflow-hidden p-2 [--duration:40s] [--gap:1rem] [gap:var(--gap)]",
        vertical ? "flex-col" : "flex-row",
        className
      )}
    >
      {Array.from({ length: repeat }).map((_, i) => (
        <div
          key={i}
          aria-hidden={i > 0 || undefined}
          className={cn("flex shrink-0 justify-around [gap:var(--gap)]", {
            "animate-marquee flex-row": !vertical && !reverse,
            "animate-marquee-reverse flex-row": !vertical && reverse,
            "animate-marquee-vertical flex-col": vertical && !reverse,
            "animate-marquee-vertical-reverse flex-col": vertical && reverse,
            "group-hover:[animation-play-state:paused]": pauseOnHover,
            "motion-reduce:hidden": i > 0,
            "motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center": i === 0,
          })}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
