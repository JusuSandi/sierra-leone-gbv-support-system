"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    __safePathRouteStart?: number;
  }
}

function now() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function initialLoadDuration() {
  const navigation = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;

  return navigation?.domContentLoadedEventEnd || navigation?.responseEnd || now();
}

function markRouteStart() {
  window.__safePathRouteStart = now();
}

function isInternalNavigation(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;

  const target = event.target;
  if (!(target instanceof Element)) return false;

  const anchor = target.closest("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;

  const url = new URL(anchor.href);
  if (url.origin !== window.location.origin) return false;
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.pathname === window.location.pathname && url.search === window.location.search) return false;

  return true;
}

export function PagePerformanceLogger() {
  const pathname = usePathname();
  const mounted = useRef(false);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (isInternalNavigation(event)) markRouteStart();
    };

    const onPopState = () => markRouteStart();

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  useEffect(() => {
    requestAnimationFrame(() => {
      const route = `${window.location.pathname}${window.location.search}`;
      const start = window.__safePathRouteStart;
      const label = mounted.current ? "route render" : "initial render";
      const duration = start ? now() - start : initialLoadDuration();

      console.info(`[perf:page] ${label} ${route} ${duration.toFixed(1)}ms`);
      window.__safePathRouteStart = undefined;
      mounted.current = true;
    });
  }, [pathname]);

  return null;
}
