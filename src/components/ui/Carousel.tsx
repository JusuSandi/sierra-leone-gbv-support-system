"use client";

import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Carousel({
  children,
  itemClassName,
  dark = false,
}: {
  children: ReactNode[];
  itemClassName?: string;
  dark?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = children.length;

  const scrollToIndex = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const child = track.children[i] as HTMLElement | undefined;
    if (child) {
      track.scrollTo({
        left: child.offsetLeft - track.offsetLeft,
        behavior: "smooth",
      });
    }
  }, []);

  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    let closest = 0;
    let minDist = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const dist = Math.abs(
        el.offsetLeft - track.offsetLeft - track.scrollLeft,
      );
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    });
    setActive(closest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  return (
    <div>
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children.map((child, i) => (
          <div
            key={i}
            className={cn(
              "shrink-0 snap-start",
              itemClassName ?? "w-[85%] sm:w-[420px]",
            )}
          >
            {child}
          </div>
        ))}
      </div>

      <div className="mt-7 flex items-center justify-between">
        <div className="flex gap-2">
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => scrollToIndex(i)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                active === i
                  ? "w-6 bg-dawn-gold"
                  : dark
                    ? "w-1.5 bg-white/25"
                    : "w-1.5 bg-ink/15",
              )}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <button
            aria-label="Previous slide"
            onClick={() => scrollToIndex(Math.max(0, active - 1))}
            disabled={active === 0}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border transition-colors disabled:opacity-30",
              dark
                ? "border-white/20 text-mist hover:bg-white/10"
                : "border-ink/15 text-ink hover:bg-ink/5",
            )}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            aria-label="Next slide"
            onClick={() => scrollToIndex(Math.min(count - 1, active + 1))}
            disabled={active === count - 1}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border transition-colors disabled:opacity-30",
              dark
                ? "border-white/20 text-mist hover:bg-white/10"
                : "border-ink/15 text-ink hover:bg-ink/5",
            )}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
