import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const SCROLL_MAP_KEY = "portfolio-route-scroll-v3";
const RETURN_FLAG_KEY = "portfolio-return-to-path";

function readScrollMap() {
  try {
    const raw = sessionStorage.getItem(SCROLL_MAP_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeScrollMap(map) {
  try {
    sessionStorage.setItem(SCROLL_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function saveScrollForPath(pathname, y = window.scrollY) {
  if (!pathname) return;
  const map = readScrollMap();
  map[pathname] = Math.max(0, Math.round(y));
  writeScrollMap(map);
}

export function getScrollForPath(pathname) {
  const map = readScrollMap();
  const val = map[pathname];
  return typeof val === "number" && Number.isFinite(val) ? val : null;
}

export function markReturningTo(pathname) {
  try {
    sessionStorage.setItem(RETURN_FLAG_KEY, pathname);
  } catch {
    // ignore
  }
}

function consumeReturningTo(pathname) {
  try {
    const flag = sessionStorage.getItem(RETURN_FLAG_KEY);
    if (flag === pathname) {
      sessionStorage.removeItem(RETURN_FLAG_KEY);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function applyInstantScroll(y) {
  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, y);
  html.scrollTop = y;
  document.body.scrollTop = y;
  html.style.scrollBehavior = prevBehavior;
}

export default function ScrollToTop() {
  const location = useLocation();
  const navType = useNavigationType();
  const activePathRef = useRef(location.pathname);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Continuously save scroll position for the active route
  useEffect(() => {
    activePathRef.current = location.pathname;
    let rafId = null;

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        saveScrollForPath(activePathRef.current, window.scrollY);
        rafId = null;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("beforeunload", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("beforeunload", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [location.pathname]);

  // Start from top when visiting a page forward; restore exact spot when returning (back/POP)
  useEffect(() => {
    const isReturning = navType === "POP" || consumeReturningTo(location.pathname);
    if (isReturning) {
      const savedY = getScrollForPath(location.pathname);
      if (savedY !== null && savedY > 0) {
        applyInstantScroll(savedY);
        const t1 = setTimeout(() => applyInstantScroll(savedY), 40);
        const t2 = setTimeout(() => applyInstantScroll(savedY), 160);
        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
        };
      }
      return undefined;
    }

    // Forward visit to a page starts cleanly at the top
    applyInstantScroll(0);
    return undefined;
  }, [location.pathname, navType]);

  return null;
}
