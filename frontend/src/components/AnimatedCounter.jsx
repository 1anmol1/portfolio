import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const PLAYED_SET = new Set();
const STORAGE_KEY = "portfolio-counters-played-v1";

function hasCounterPlayed(key) {
  if (PLAYED_SET.has(key)) return true;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list) && list.includes(key)) {
      PLAYED_SET.add(key);
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

function markCounterPlayed(key) {
  PLAYED_SET.add(key);
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!list.includes(key)) {
      list.push(key);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore storage errors
  }
}

export default function AnimatedCounter({
  value = "",
  duration = 1750,
  delay = 0,
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const raw = String(value ?? "");
  const counterKey = raw.trim();
  const alreadyPlayed = hasCounterPlayed(counterKey);

  const match = raw.match(/^([^\d-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  const decimals = match && match[2].includes(".") ? match[2].split(".")[1].length : 0;
  const zeroText = match ? `${match[1]}${(0).toFixed(decimals)}${match[3]}` : raw;

  const [display, setDisplay] = useState(alreadyPlayed ? raw : zeroText);
  const [settled, setSettled] = useState(alreadyPlayed);

  useEffect(() => {
    if (!match) {
      setDisplay(raw);
      setSettled(true);
      return undefined;
    }
    if (hasCounterPlayed(counterKey)) {
      setDisplay(raw);
      setSettled(true);
      return undefined;
    }
    if (!isInView) {
      setDisplay(zeroText);
      setSettled(false);
      return undefined;
    }

    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    if (!Number.isFinite(target)) {
      setDisplay(raw);
      setSettled(true);
      return undefined;
    }

    let rafId;
    const startTimeout = setTimeout(() => {
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = target * eased;
        setDisplay(`${prefix}${current.toFixed(decimals)}${suffix}`);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(raw);
          setSettled(true);
          markCounterPlayed(counterKey);
        }
      };

      rafId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(startTimeout);
      if (rafId) cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView, raw, duration, delay, counterKey]);

  return (
    <motion.span
      ref={ref}
      className={`animated-counter ${settled ? "is-settled" : ""}`}
      animate={settled && !alreadyPlayed ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
    >
      {display}
    </motion.span>
  );
}
