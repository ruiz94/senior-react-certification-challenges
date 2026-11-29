import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 5.2: useLayoutEffect TIMING & THE VISUAL FLICKER TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are implementing a contextual Floating Tooltip / Popover for an analytics dashboard.
 * The tooltip needs to measure the target anchor element's bounding rect and position
 * itself directly above the anchor with dynamic collision offsets.
 * 
 * Open the live preview:
 * 1. Click "Show Analytics Popover" or hover over the targets.
 * 2. Look closely at the visual rendering behavior:
 *    Notice the **visual flicker / frame jump**!
 *    The tooltip briefly flashes at coordinate `(0, 0)` in the top-left corner
 *    for one frame before jumping to the correct position above the button!
 * 
 * Why?
 * The developer used `useEffect`:
 * 1. React renders the tooltip with initial state `{ top: 0, left: 0 }`.
 * 2. The browser paints the screen $\rightarrow$ The user sees the tooltip at (0, 0)!
 * 3. `useEffect` runs asynchronously AFTER paint. It measures DOM nodes, calculates
 *    the real position, and calls `setCoords()`.
 * 4. React renders again, and the browser paints a second time $\rightarrow$ Tooltip jumps!
 * 
 * 🎯 YOUR MISSION:
 * 1. Synchronous DOM Measurement:
 *    Replace `useEffect` with `useLayoutEffect` for the DOM measurement and positioning pass.
 *    `useLayoutEffect` runs synchronously *after DOM mutation but BEFORE the browser paints*!
 *    React applies the measured coordinates in the same paint pass, eliminating visual flicker!
 * 
 * 2. Isomorphic SSR Safety:
 *    If `useLayoutEffect` is run in an SSR environment (Next.js/Remix), React throws a warning.
 *    Implement an isomorphic hook:
 *    `const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;`
 * 
 * 3. Verify:
 *    - Clicking "Show Analytics Popover" displays the tooltip directly above the target with ZERO visual flicker or jumping from (0, 0).
 * ---------------------------------------------------------------------------
 */

// Strategy 3 from study guide: Isomorphic layout hook
export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface TooltipCoords {
  top: number;
  left: number;
}

export function Problem() {
  const [showTooltip, setShowTooltip] = useState(false);
  const [flickerDemoSlowdown, setFlickerDemoSlowdown] = useState(true);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // 🔴 BUG: Tooltip coordinates start at (0, 0)
  const [coords, setCoords] = useState<TooltipCoords>({ top: 0, left: 0 });
  const [renderTimeline, setRenderTimeline] = useState<string[]>([]);

  // 🔴 BUG: Using `useEffect` runs AFTER the browser paints (0, 0)!
  useIsomorphicLayoutEffect(() => {
    if (!showTooltip || !buttonRef.current) return;

    // Simulate standard main-thread delay or animation frame delay to make the flicker obvious
    const measure = () => {
      const rect = buttonRef.current!.getBoundingClientRect();
      // Calculate position centered above the button
      const newTop = rect.top - 48;
      const newLeft = rect.left + rect.width / 2 - 80;

      setCoords({ top: newTop, left: newLeft });
      setRenderTimeline((prev) => [
        ...prev.slice(-3),
        `Painted (0, 0) -> Jumped to (${Math.round(newLeft)}, ${Math.round(newTop)}) via useEffect`,
      ]);
    };

    // if (flickerDemoSlowdown) {
    //   // Artificial 1-frame delay simulating browser paint timing
    //   const timer = setTimeout(measure, 60);
    //   return () => clearTimeout(timer);
    // } else {
    // }
    measure();
  }, [showTooltip, flickerDemoSlowdown]);

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📐 Floating Popover (useLayoutEffect Timing)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Notice how measuring in <code>useEffect</code> paints at (0, 0) before jumping into place.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: 10, border: '1px solid #cbd5e1', position: 'relative', minHeight: 240, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <label style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={flickerDemoSlowdown}
              onChange={(e) => setFlickerDemoSlowdown(e.target.checked)}
            />
            Emulate 1-frame paint delay (Highlights visual flicker)
          </label>
        </div>

        <button
          ref={buttonRef}
          onClick={() => {
            // Reset to 0,0 each time opened to demonstrate the jump
            setCoords({ top: 0, left: 0 });
            setShowTooltip((prev) => !prev);
          }}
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
              transition: 'none',
            }}
          >
            📊 Popover: {coords.top === 0 && coords.left === 0 ? '⚠️ (0, 0) FLICKER!' : '✓ Positioned'}
          </div>
        )}
      </div>

      {/* Timeline Audit Log */}
      {renderTimeline.length > 0 && (
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Render Timing Timeline:
          </span>
          <ul style={{ margin: '0.4rem 0 0 0', paddingLeft: '1.2rem', fontSize: '0.82rem', color: '#b91c1c' }}>
            {renderTimeline.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Is the DOM measurement performed in <code>useLayoutEffect</code> (or isomorphic hook) before browser paint?
          </li>
          <li>
            Does the popover render immediately at its final coordinates without flashing at <code>(0, 0)</code>?
          </li>
          <li>
            Is SSR safety considered via <code>typeof window !== 'undefined'</code>?
          </li>
        </ul>
      </div>
    </div>
  );
}
