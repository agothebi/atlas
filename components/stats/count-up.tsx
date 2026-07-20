"use client";

import { useEffect, useState } from "react";

/** Animates 0 → target with an ease-out curve on mount / target change. */
export function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf: number;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

export function CountUp({
  target,
  decimals = 0,
  suffix = "",
  className,
}: {
  target: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const value = useCountUp(target);
  return (
    <span className={className}>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
