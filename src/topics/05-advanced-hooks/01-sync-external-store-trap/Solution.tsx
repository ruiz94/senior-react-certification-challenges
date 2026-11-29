import React, { useSyncExternalStore, useRef } from 'react';
import { telemetryStore, type NetworkTelemetry } from './store';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 5.1: useSyncExternalStore WITH STABLE GETSNAPSHOT & SSR SUPPORT
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Referential Stability in getSnapshot:
 *    `getSnapshot` MUST return an immutable value or reference.
 *    By passing `telemetryStore.getSnapshot` directly, React compares the previous
 *    snapshot reference with the next snapshot reference via `Object.is`.
 *    Since `telemetryStore` only allocates a new state object when data changes,
 *    React never re-renders unnecessarily.
 * 2. Hydration Safety with getServerSnapshot:
 *    Provides a static, deterministic snapshot used by SSR frameworks to render
 *    matching markup on server and client before client hydration.
 * ---------------------------------------------------------------------------
 */

const SERVER_SNAPSHOT: NetworkTelemetry = {
  isOnline: true,
  downlinkSpeedMbps: 25.0,
  rttMs: 30,
};

export function useNetworkTelemetry(): NetworkTelemetry {
  return useSyncExternalStore(
    telemetryStore.subscribe,
    telemetryStore.getSnapshot,     // ✅ Stable cached reference
    () => SERVER_SNAPSHOT           // ✅ SSR fallback snapshot
  );
}

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo verifying criteria)
// ============================================================================

export function Solution() {
  const rendersRef = useRef(0);
  rendersRef.current++;

  const telemetry = useNetworkTelemetry();

  const handlePing = () => {
    telemetryStore.simulatePing();
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📡 Network Telemetry (Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Stable <code>getSnapshot</code> reference prevents re-render loops and supports SSR.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #cbd5e1' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: telemetry.isOnline ? '#10b981' : '#ef4444',
              }}
            />
            <strong style={{ color: '#0f172a' }}>
              {telemetry.isOnline ? 'Online (Connected)' : 'Offline (Disconnected)'}
            </strong>
          </div>

          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              padding: '0.2rem 0.6rem',
              borderRadius: 999,
              background: '#dcfce7',
              color: '#166534',
            }}
          >
            Render Passes: {rendersRef.current} (Optimal)
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ background: '#ffffff', padding: '1rem', borderRadius: 8, border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>DOWNLINK SPEED</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0284c7' }}>
              {telemetry.downlinkSpeedMbps} <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Mbps</span>
            </div>
          </div>

          <div style={{ background: '#ffffff', padding: '1rem', borderRadius: 8, border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>ROUND-TRIP TIME (RTT)</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: telemetry.rttMs > 100 ? '#ef4444' : '#16a34a' }}>
              {telemetry.rttMs} <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>ms</span>
            </div>
          </div>
        </div>

        <button
          onClick={handlePing}
          style={{
            background: '#0284c7',
            color: '#ffffff',
            border: 'none',
            borderRadius: 6,
            padding: '0.5rem 1rem',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          ⚡ Simulate Store Ping (External Event)
        </button>
      </div>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li><code>telemetryStore.getSnapshot</code> returns an immutable, cached reference.</li>
          <li><code>getServerSnapshot</code> supplies a deterministic static fallback for SSR environments.</li>
          <li>Re-renders only occur when the external store genuinely updates data.</li>
        </ul>
      </div>
    </div>
  );
}
