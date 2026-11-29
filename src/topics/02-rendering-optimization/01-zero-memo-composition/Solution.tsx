import { useState, useRef, useEffect, type ReactNode } from 'react';

function simulateExpensiveTreeRender() {
  let total = 0;
  for (let i = 0; i < 45000; i++) {
    total += Math.sqrt(i) * Math.sin(i);
  }
  return total;
}

// EXPENSIVE COMPONENT: Untouched, NO React.memo() used!
function ExpensiveAnalyticsTree() {
  simulateExpensiveTreeRender();

  const countBadgeRef = useRef<HTMLSpanElement>(null);
  const rendersRef = useRef(0);

  useEffect(() => {
    rendersRef.current++;
    if (countBadgeRef.current) {
      const isOptimized = rendersRef.current === 1;
      countBadgeRef.current.textContent = `Render Count: ${rendersRef.current} ${isOptimized ? '✅ Fully Optimized!' : '⚠️ Unnecessary Re-render'}`;
      countBadgeRef.current.style.background = isOptimized ? '#dcfce7' : '#fee2e2';
      countBadgeRef.current.style.color = isOptimized ? '#166534' : '#991b1b';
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
          Render Count: 1 ✅ Fully Optimized!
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

/**
 * ---------------------------------------------------------------------------
 * PRINCIPLE 1: "MOVE STATE DOWN"
 * ---------------------------------------------------------------------------
 * Isolate the zoom slider state into its own leaf component.
 * When dragging the slider, ONLY ZoomSlider re-renders!
 * The parent dashboard and ExpensiveAnalyticsTree are never touched!
 */
function ZoomSlider() {
  const [zoomLevel, setZoomLevel] = useState(1);

  return (
    <div>
      <label className="label" htmlFor="zoom-slider-opt">
        Interactive Zoom Level: <strong>{zoomLevel}x</strong>
      </label>
      <input
        id="zoom-slider-opt"
        type="range"
        min="1"
        max="5"
        step="0.1"
        value={zoomLevel}
        onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
        style={{ width: '220px' }}
      />
    </div>
  );
}

/**
 * ---------------------------------------------------------------------------
 * PRINCIPLE 2: "LIFT CONTENT UP / PASS AS CHILDREN"
 * ---------------------------------------------------------------------------
 * ThemeContainer owns the themeColor state.
 * But because ExpensiveAnalyticsTree is passed as `children` into ThemeContainer,
 * the JSX element instance reference is identical across re-renders.
 * React skips reconciling `children` completely!
 */
function ThemeContainer({ children }: { children: ReactNode }) {
  const [themeColor, setThemeColor] = useState('#10b981');

  return (
    <div className="challenge-container">
      <div
        className="controls-panel"
        style={{ borderLeft: `5px solid ${themeColor}` }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          {/* ZoomSlider manages its own state via "Move State Down" */}
          <ZoomSlider />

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

      {/* React skips re-rendering children because its reference did not change! */}
      {children}
    </div>
  );
}

/**
 * The Root Container:
 * Notice: Zero useMemo, Zero useCallback, Zero React.memo!
 */
export function Solution() {
  return (
    <ThemeContainer>
      <ExpensiveAnalyticsTree />
    </ThemeContainer>
  );
}
