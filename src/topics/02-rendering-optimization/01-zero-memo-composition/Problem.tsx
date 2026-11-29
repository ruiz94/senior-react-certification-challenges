import { useState, useRef, useEffect } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 2.1: ZERO-MEMOIZATION OPTIMIZATION (COMPOSITION PATTERNS)
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * Move the "Zoom Slider" below or click the "Theme Color" buttons.
 * Look at the "Render Count" badge on the Expensive Analytics Tree.
 * 
 * Notice that on EVERY slider touch or color click:
 * 1. The Expensive Analytics Tree re-renders synchronously!
 * 2. Dragging the slider stutters and drops frames.
 * 3. The render counter increments rapidly.
 * 
 * 🛑 STRICT SENIOR INTERVIEW CONSTRAINT:
 * Optimize this component so the Expensive Tree NEVER re-renders when the
 * slider or theme changes.
 * 
 * 👉 YOU MUST ACCOMPLISH THIS WITH:
 * - ❌ ZERO `useMemo()`
 * - ❌ ZERO `useCallback()`
 * - ❌ ZERO `React.memo()`
 * 
 * 🎯 HOW TO SOLVE IT (THE 2 ARCHITECTURAL PRINCIPLES):
 * Principle 1: "Move State Down"
 *   Isolate the stateful widget (e.g., the zoom slider) into its own child component
 *   so its state updates only re-render the widget itself, not the parent dashboard!
 * 
 * Principle 2: "Lift Content Up / Use children as Props"
 *   If the parent container needs to manage styling (like the theme color wrapper),
 *   pass the expensive tree as `children` into that wrapper.
 *   Because `children` is created in an outer scope, its JSX element reference
 *   stays identical, and React skips re-rendering it automatically!
 * ---------------------------------------------------------------------------
 */

// Pure deterministic CPU burn to simulate rendering heavy SVG nodes/data charts
function simulateExpensiveTreeRender() {
  let total = 0;
  for (let i = 0; i < 45000; i++) {
    total += Math.sqrt(i) * Math.sin(i);
  }
  return total;
}

// 🔴 EXPENSIVE COMPONENT: Takes ~40-60ms to render
function ExpensiveAnalyticsTree() {
  console.log('ExpensiveAnalyticsTree rendered')
  simulateExpensiveTreeRender();

  const countBadgeRef = useRef<HTMLSpanElement>(null);
  const rendersRef = useRef(0);

  // Updating the render count badge in useEffect is React 19 compiler-compliant
  useEffect(() => {
    rendersRef.current++;
    if (countBadgeRef.current) {
      const isUnnecessary = rendersRef.current > 1;
      countBadgeRef.current.textContent = `Render Count: ${rendersRef.current} ${isUnnecessary ? '⚠️ Unnecessary Re-render!' : '✅ Initial Mount'}`;
      countBadgeRef.current.style.background = isUnnecessary ? '#fee2e2' : '#dcfce7';
      countBadgeRef.current.style.color = isUnnecessary ? '#991b1b' : '#166534';
    }
    return () => {
      rendersRef.current = 0
    }
  });

  return (
    <div className="chart-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4>Deep Network Topology & Server Nodes</h4>
        <span
          ref={countBadgeRef}
          className="badge"
          style={{ background: '#dcfce7', color: '#166534', fontWeight: 700 }}
        >
          Render Count: 1 ✅ Initial Mount
        </span>
      </div>

      <p style={{ fontSize: '0.85rem', color: 'var(--text)', margin: '0.5rem 0 1rem 0' }}>
        Simulates 500+ complex interactive SVG node graphs and data pipelines.
      </p>

      <div className="node-grid">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="server-node">
            <span className="node-dot" />
            <span>Worker-Node #{i + 1}</span>
            <small style={{ color: 'var(--text)', marginLeft: 'auto' }}>Active</small>
          </div>
        ))}
      </div>
    </div>
  );
}

const ZoomLevelContainer = () => {
  const [zoomLevel, setZoomLevel] = useState(1);
  return (
    <div>
      <label className="label" htmlFor="zoom-slider">
        Interactive Zoom Level: <strong>{zoomLevel}x</strong>
      </label>
      <input
        id="zoom-slider"
        type="range"
        min="1"
        max="5"
        step="0.1"
        value={zoomLevel}
        onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
        style={{ width: '220px' }}
      />
    </div>
  )
}

const ControlsPanel = () => {
  const [themeColor, setThemeColor] = useState('#6366f1');
  return (
    <div
      className="controls-panel"
      style={{ borderLeft: `5px solid ${themeColor}` }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <ZoomLevelContainer />

        <div>
          <label className="label">Dashboard Accent Color:</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['#6366f1', '#10b981', '#f59e0b', '#ec4899'].map((color) => (
              <button
                key={color}
                onClick={() => setThemeColor(color)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: color,
                  border: themeColor === color ? '3px solid #000' : '1px solid var(--border)',
                  cursor: 'pointer',
                }}
                title={color}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Problem() {

  return (
    <div className="challenge-container">
      {/* 🔴 Controls panel re-renders the entire Problem component on every state change */}
      <ControlsPanel />

      {/* 🔴 UNOPTIMIZED: Re-renders every time zoomLevel or themeColor changes! */}
      <ExpensiveAnalyticsTree />
    </div>
  );
}
