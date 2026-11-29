import React, { useSyncExternalStore, useRef, useEffect, useState, useMemo } from 'react';
import { telemetryStore, type NetworkTelemetry } from './store';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 5.1: useSyncExternalStore & THE getSnapshot REFERENCE TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are integrating an external WebSocket network telemetry store with React.
 * The original developer used `useSyncExternalStore`, but they made a classic
 * senior certification exam mistake:
 * 
 * Look at the custom hook `useBuggyTelemetry()` below:
 * ```tsx
 * const snapshot = useSyncExternalStore(
 *   telemetryStore.subscribe,
 *   () => ({
 *     isOnline: telemetryStore.getRawValues().isOnline,
 *     downlinkSpeedMbps: telemetryStore.getRawValues().downlink,
 *     rttMs: telemetryStore.getRawValues().rtt,
 *   })
 * );
 * ```
 * 
 * Why is this catastrophic?
 * On every render, React calls `getSnapshot()` and compares the returned value with
 * the previous snapshot using `Object.is(prev, next)`.
 * Because an inline object `{ ... }` allocates a brand new memory reference every time,
 * `Object.is` ALWAYS returns `false`!
 * 
 * React thinks the external store has changed, schedules an immediate re-render,
 * calls `getSnapshot()` again, gets another new object, and loops endlessly until
 * React throws:
 * "The result of getSnapshot should be cached to avoid an infinite loop"
 * 
 * Furthermore, the developer forgot to provide `getServerSnapshot`, which will cause
 * hydration mismatches on server-rendered pages (Next.js / Remix / SSR).
 * 
 * 🎯 YOUR MISSION:
 * 1. Refactor `useNetworkTelemetry()`:
 *    - `getSnapshot` MUST return a stable, cached reference:
 *      Use `telemetryStore.getSnapshot` directly (which returns an immutable state object).
 *    - Provide `getServerSnapshot` that returns a deterministic fallback:
 *      `{ isOnline: true, downlinkSpeedMbps: 20, rttMs: 30 }`.
 * 
 * 2. Verify:
 *    - The telemetry monitor renders stably without triggering infinite re-render warnings.
 *    - Clicking "⚡ Simulate Store Ping" updates the UI metrics cleanly with exactly 1 re-render per ping.
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 🔴 BROKEN HOOK IMPLEMENTATION
// ============================================================================

// Server fallback snapshot constant
const SERVER_SNAPSHOT: NetworkTelemetry = {
  isOnline: true,
  downlinkSpeedMbps: 25.0,
  rttMs: 30,
};

export function useNetworkTelemetry(): NetworkTelemetry {
  // 🔴 BUG #1: `getSnapshot` function allocates a brand new object on every call!
  // In React 18/19, this triggers: "The result of getSnapshot should be cached to avoid an infinite loop"
  // const buggyGetSnapshot = () => {
  //   const raw = telemetryStore.getRawValues();
  //   return {
  //     isOnline: raw.isOnline,
  //     downlinkSpeedMbps: raw.downlink,
  //     rttMs: raw.rtt,
  //   };
  // };

  // 🔴 BUG #2: Missing getServerSnapshot parameter!
  return useSyncExternalStore(
    telemetryStore.subscribe,
    telemetryStore.getSnapshot, // 🔴 Broken: non-cached object reference
    () => SERVER_SNAPSHOT
  );
}

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo)
// ============================================================================

export function Problem() {
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Catch the render loop safely so the whole lab doesn't freeze
  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📡 Network Telemetry (useSyncExternalStore Trap)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Notice how constructing a new object in <code>getSnapshot</code> causes an infinite update loop.
        </p>
      </div>

      {hasError ? (
        <div style={{ background: '#fee2e2', border: '1px solid #fecdd3', padding: '1.25rem', borderRadius: 8, color: '#991b1b' }}>
          <h3 style={{ margin: '0 0 0.5rem 0' }}>💥 React Re-render Loop Detected!</h3>
          <p style={{ margin: 0, fontSize: '0.88rem', fontFamily: 'monospace' }}>
            {errorMessage}
          </p>
          <button
            onClick={() => setHasError(false)}
            style={{ marginTop: '1rem', padding: '0.4rem 0.8rem', background: '#991b1b', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
          >
            Retry Render
          </button>
        </div>
      ) : (
        <TelemetryCard onError={(msg) => { setHasError(true); setErrorMessage(msg); }} />
      )}

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Does <code>getSnapshot</code> return a referentially stable reference (e.g. <code>telemetryStore.getSnapshot</code>)?
          </li>
          <li>
            Is <code>getServerSnapshot</code> provided to ensure SSR hydration consistency?
          </li>
          <li>
            Does clicking <strong>"⚡ Simulate Store Ping"</strong> update the network metrics without infinite re-renders?
          </li>
        </ul>
      </div>
    </div>
  );
}

function TelemetryCard({ onError }: { onError: (msg: string) => void }) {
  const rendersRef = useRef(0);
  rendersRef.current++;

  // Circuit breaker: prevent freezing the browser tab if infinite loop triggers
  if (rendersRef.current > 40) {
    throw new Error('Maximum update depth exceeded: getSnapshot must return a cached reference!');
  }

  let telemetry: NetworkTelemetry;

  try {
    // Attempt hook execution
    // eslint-disable-next-line react-hooks/rules-of-hooks
    telemetry = useNetworkTelemetry();
  } catch (err: any) {
    useEffect(() => {
      onError(err?.message || 'Infinite loop in useSyncExternalStore');
    }, [onError, err]);
    return null;
  }

  const handlePing = () => {
    telemetryStore.simulatePing();
  };

  return (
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
            background: rendersRef.current > 20 ? '#fee2e2' : '#dcfce7',
            color: rendersRef.current > 20 ? '#991b1b' : '#166534',
          }}
        >
          Render Passes: {rendersRef.current}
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
  );
}
