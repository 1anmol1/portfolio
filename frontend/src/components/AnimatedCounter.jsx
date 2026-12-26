import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

export default function AnimatedCounter({
  value = "",
  duration = 1750,
  delay = 0,
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const raw = String(value ?? "");

  const match = raw.match(/^([^\d-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  const decimals = match && match[2].includes(".") ? match[2].split(".")[1].length : 0;
  const zeroText = match ? `${match[1]}${(0).toFixed(decimals)}${match[3]}` : raw;

  const [display, setDisplay] = useState(zeroText);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!match) {
      setDisplay(raw);
      return;
    }
    if (!isInView) {
      setDisplay(zeroText);
      setSettled(false);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    if (!Number.isFinite(target)) {
      setDisplay(raw);
      return;
    }

    let rafId;
    let startTimeout;

    startTimeout = setTimeout(() => {
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Smooth exponential ease-out: fast satisfying roll, crisp slowdown near target
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = target * eased;
        setDisplay(`${prefix}${current.toFixed(decimals)}${suffix}`);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(raw);
          setSettled(true);
        }
      };

      rafId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(startTimeout);
      if (rafId) cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView, raw, duration, delay]);

  return (
    <motion.span
      ref={ref}
      className={`animated-counter ${settled ? "is-settled" : ""}`}
      animate={settled ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
    >
      {display}
    </motion.span>
  );
}
