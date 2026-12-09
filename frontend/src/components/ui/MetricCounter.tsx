import { useEffect, useState } from 'react';

interface MetricCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
}

export function MetricCounter({ value, suffix = '', prefix = '', durationMs = 500 }: MetricCounterProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let frameId: number;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, durationMs]);

  return (
    <span className="tabular-nums font-display" style={{ fontWeight: 700 }}>
      {prefix}
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
}
