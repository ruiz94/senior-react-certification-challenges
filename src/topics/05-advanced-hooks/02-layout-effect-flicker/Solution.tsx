import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 5.2: SYNCHRONOUS DOM MEASUREMENT VIA useLayoutEffect
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Execution Timing:
 *    `useLayoutEffect` runs synchronously immediately after React commits DOM mutations
 *    and BEFORE the browser paints pixels on screen.
 * 2. Zero Visual Flicker (Eliminating CLS):
 *    Measuring the DOM bounding rect and calling `setCoords` inside `useLayoutEffect`
 *    causes React to process the state update in the same synchronization pass,
 *    preventing the browser from ever painting the initial (0, 0) coordinates.
 * 3. Isomorphic SSR Guard:
 *    Falling back to `useEffect` on the server (`typeof window !== 'undefined'`)
 *    avoids the React SSR console warning when running on Next.js/Remix.
 * ---------------------------------------------------------------------------
 */

export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface TooltipCoords {
  top: number;
  left: number;
}

export function Solution() {
  const [showTooltip, setShowTooltip] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [coords, setCoords] = useState<TooltipCoords>({ top: 0, left: 0 });
  const [renderTimeline, setRenderTimeline] = useState<string[]>([]);

  // ✅ Synchronous measurement before paint
  useIsomorphicLayoutEffect(() => {
    if (!showTooltip || !buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const newTop = rect.top - 48;
    const newLeft = rect.left + rect.width / 2 - 80;

    setCoords({ top: newTop, left: newLeft });
    setRenderTimeline((prev) => [
      ...prev.slice(-3),
      `Measured synchronously BEFORE paint -> Rendered directly at (${Math.round(newLeft)}, ${Math.round(newTop)})`,
    ]);
  }, [showTooltip]);

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📐 Floating Popover (Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Synchronous DOM measurement via <code>useLayoutEffect</code> eliminates visual layout shift.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: 10, border: '1px solid #cbd5e1', position: 'relative', minHeight: 240, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <button
          ref={buttonRef}
          onClick={() => setShowTooltip((prev) => !prev)}
          style={{
            background: '#0284c7',
            color: '#ffffff',
            border: 'none',
            borderRadius: 6,
            padding: '0.6rem 1.2rem',
            fontWeight: 600,
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          {showTooltip ? 'Hide Popover' : '⚡ Show Analytics Popover'}
        </button>

        {/* Floating Tooltip Component */}
        {showTooltip && (
          <div
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              background: '#0f172a',
              color: '#f8fafc',
              padding: '0.4rem 0.8rem',
              borderRadius: 6,
              fontSize: '0.82rem',
              fontWeight: 600,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              pointerEvents: 'none',
              zIndex: 1000,
            }}
          >
            📊 Popover: ✓ Cleanly Positioned (Zero Flicker)
          </div>
        )}
      </div>

      {/* Timeline Audit Log */}
      {renderTimeline.length > 0 && (
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Render Timing Timeline:
          </span>
          <ul style={{ margin: '0.4rem 0 0 0', paddingLeft: '1.2rem', fontSize: '0.82rem', color: '#166534' }}>
            {renderTimeline.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li><code>useLayoutEffect</code> executes synchronously before browser paint.</li>
          <li>Browser paints the popover directly in its calculated position (no (0, 0) flash).</li>
          <li><code>useIsomorphicLayoutEffect</code> handles SSR environments without warnings.</li>
        </ul>
      </div>
    </div>
  );
}
