import { useEffect, useRef, useState } from 'react';

/**
 * Signature SkillSwap circular time-credit dial.
 * Animates ring stroke and numeric counter smoothly whenever `balance` changes.
 */
export default function CreditDial({
  balance,
  maxScale = 20,
  size = 168,
  variant = 'hero', // 'hero' | 'surface'
  testId = 'credit-dial',
}) {
  const [displayBalance, setDisplayBalance] = useState(balance);
  const [delta, setDelta] = useState(null);
  const [popping, setPopping] = useState(false);
  const prevBalanceRef = useRef(balance);

  useEffect(() => {
    const prev = prevBalanceRef.current;
    if (prev === balance) return;

    const diff = balance - prev;
    prevBalanceRef.current = balance;
    setDelta(diff);
    setPopping(true);

    const startVal = prev;
    const endVal = balance;
    const duration = 420;
    const startTime = performance.now();
    let rafId;

    const tick = (now) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplayBalance(Math.round(startVal + (endVal - startVal) * eased));
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    const popTimer = setTimeout(() => setPopping(false), 480);
    const deltaTimer = setTimeout(() => setDelta(null), 2400);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(popTimer);
      clearTimeout(deltaTimer);
    };
  }, [balance]);

  const strokeWidth = size >= 150 ? 13 : 10;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedRatio = Math.max(0, Math.min(1, balance / maxScale));
  const dashOffset = circumference * (1 - clampedRatio);

  return (
    <div
      className={`credit-dial ${variant === 'surface' ? 'on-surface' : ''}`}
      style={{ width: size, height: size }}
      data-testid={testId}
      aria-label={`Time credit balance: ${balance} credits`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className="credit-dial-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className="credit-dial-progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>

      <div className="credit-dial-center">
        <span
          className={`credit-dial-value ${popping ? 'pop' : ''}`}
          style={{ fontSize: size >= 150 ? '2.6rem' : '1.9rem' }}
          data-testid={`${testId}-value`}
        >
          {displayBalance}
        </span>
        <span className="credit-dial-unit">Time Credits</span>
      </div>

      {delta !== null && (
        <span
          className={`credit-delta-pill ${delta > 0 ? 'positive' : ''}`}
          data-testid="credit-delta-badge"
        >
          {delta > 0 ? `+${delta}` : delta}
        </span>
      )}
    </div>
  );
}
