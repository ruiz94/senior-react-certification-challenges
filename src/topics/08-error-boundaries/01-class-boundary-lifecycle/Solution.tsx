import React, { Component, useState, type ReactNode } from 'react';
import { telemetryService, type TelemetryLog } from './Problem';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 8.1: CLASS-BASED ERROR BOUNDARY & PURITY/LOGGING LIFECYCLE
 * ---------------------------------------------------------------------------
 * 
 * Key Architectural Fixes:
 * 1. PURE getDerivedStateFromError:
 *    - Runs during the RENDER phase.
 *    - Strictly pure: updates state so next render shows fallback UI.
 *    - Zero side effects (no telemetry, no fetch, no mutation).
 * 
 * 2. Commit-Phase Logging in componentDidCatch:
 *    - Runs during the COMMIT phase after React paints the fallback.
 *    - Valid location for side effects: logs to telemetry service with
 *      error instance and `errorInfo.componentStack`.
 * 
 * 3. State Reset & Recovery:
 *    - `handleReset` clears `hasError: false` and `error: null`.
 *    - Invokes optional `props.onReset?.()` to allow parents to reset data.
 * ---------------------------------------------------------------------------
 */

interface ErrorBoundaryProps {
  fallback?: (error: Error, reset: () => void) => ReactNode;
  onReset?: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class CustomErrorBoundarySolution extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  // ✅ 1. Pure render-phase state update
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  // ✅ 2. Commit-phase side effects & stack logging
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    telemetryService.logError(error, 'commit (CORRECT)', errorInfo.componentStack);
  }

  // ✅ 3. Reset and recover state
  handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleReset);
      }
      return (
        <div style={{ padding: '1.25rem', background: '#fef2f2', border: '1px solid #ef4444', borderRadius: '8px' }}>
          <h4 style={{ color: '#991b1b', margin: '0 0 0.5rem 0' }}>🚨 Portfolio Analytics Crashed</h4>
          <p style={{ color: '#b91c1c', fontSize: '0.85rem' }}>{this.state.error.message}</p>
          <button
            onClick={this.handleReset}
            style={{
              marginTop: '0.5rem',
              padding: '0.4rem 0.8rem',
              background: '#b91c1c',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Retry Analysis
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// ============================================================================
// Child Component
// ============================================================================

interface PortfolioData {
  equities: number;
  fixedIncome: number;
  commodities: number;
  crypto: number;
}

function PortfolioAnalyticsWidget({ data }: { data: PortfolioData | null }) {
  if (!data) {
    throw new Error('PortfolioDataCorruptException: Asset allocation dataset is null or undefined.');
  }

  const total = data.equities + data.fixedIncome + data.commodities + data.crypto;
  if (isNaN(total) || total === 0) {
    throw new Error('PortfolioDataCorruptException: Asset allocation sum = NaN. Matrix uninvertible.');
  }

  return (
    <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <h4 style={{ margin: 0, color: '#1e293b' }}>📊 Real-Time Asset Allocation (Solution)</h4>
        <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: '#dcfce7', color: '#166534', borderRadius: '4px', fontWeight: 600 }}>
          HEALTHY
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', fontSize: '0.85rem' }}>
        <div>📈 Equities: <strong>${data.equities.toLocaleString()}</strong></div>
        <div>🏛️ Fixed Income: <strong>${data.fixedIncome.toLocaleString()}</strong></div>
        <div>🪙 Commodities: <strong>${data.commodities.toLocaleString()}</strong></div>
        <div>⚡ Crypto: <strong>${data.crypto.toLocaleString()}</strong></div>
      </div>
      <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid #e2e8f0', fontSize: '0.9rem', fontWeight: 600, color: '#0f172a' }}>
        Total Portfolio Value: ${total.toLocaleString()}
      </div>
    </div>
  );
}

// ============================================================================
// Interactive Playground Harness
// ============================================================================

const VALID_DATA: PortfolioData = {
  equities: 550000,
  fixedIncome: 250000,
  commodities: 100000,
  crypto: 100000,
};

export function Solution() {
  const [isCorrupted, setIsCorrupted] = useState(false);
  const [logs, setLogs] = useState<TelemetryLog[]>([]);

  React.useEffect(() => {
    return telemetryService.subscribe(() => {
      setLogs(telemetryService.getLogs());
    });
  }, []);

  const handleCorrupt = () => {
    setIsCorrupted(true);
  };

  const handleRestore = () => {
    setIsCorrupted(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={handleCorrupt}
          style={{
            padding: '0.5rem 1rem',
            background: '#ef4444',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          💥 Inject Corrupted Data (Trigger Render Crash)
        </button>
        <button
          onClick={handleRestore}
          style={{
            padding: '0.5rem 1rem',
            background: '#10b981',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          ✅ Restore Valid Portfolio Data
        </button>
        <button
          onClick={() => telemetryService.clear()}
          style={{
            padding: '0.5rem 0.8rem',
            background: '#64748b',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '0.8rem',
            cursor: 'pointer',
          }}
        >
          Clear Telemetry Logs
        </button>
      </div>

      {/* Error Boundary Wrapped Section */}
      <div style={{ border: '2px dashed #10b981', padding: '1rem', borderRadius: '8px', background: '#f0fdf4' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#15803d', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
          Protected Subtree (&lt;CustomErrorBoundarySolution&gt;)
        </div>

        <CustomErrorBoundarySolution
          onReset={handleRestore}
          fallback={(error, reset) => (
            <div style={{ padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '6px' }}>
              <h4 style={{ color: '#9f1239', margin: '0 0 0.25rem 0' }}>🚨 Portfolio Engine Offline</h4>
              <p style={{ color: '#be123c', fontSize: '0.85rem', margin: '0 0 0.75rem 0' }}>{error.message}</p>
              <button
                onClick={reset}
                style={{
                  padding: '0.4rem 0.9rem',
                  background: '#e11d48',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                🔄 Retry & Recover
              </button>
            </div>
          )}
        >
          <PortfolioAnalyticsWidget data={isCorrupted ? null : VALID_DATA} />
        </CustomErrorBoundarySolution>
      </div>

      {/* Telemetry Inspector Console */}
      <div style={{ background: '#0f172a', color: '#f8fafc', padding: '1rem', borderRadius: '8px', fontFamily: 'monospace', fontSize: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <strong style={{ color: '#38bdf8' }}>📡 Live Telemetry Diagnostic Log (Sentry / Datadog)</strong>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{logs.length} events logged</span>
        </div>
        {logs.length === 0 ? (
          <div style={{ color: '#64748b', fontStyle: 'italic' }}>No telemetry events recorded yet. Click "Inject Corrupted Data" to test.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
            {logs.map((log) => (
              <div
                key={log.id}
                style={{
                  padding: '0.5rem',
                  borderRadius: '4px',
                  background: log.phase.includes('ILLEGAL') ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                  borderLeft: `4px solid ${log.phase.includes('ILLEGAL') ? '#ef4444' : '#10b981'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, color: log.phase.includes('ILLEGAL') ? '#f87171' : '#4ade80' }}>
                    [{log.phase}]
                  </span>
                  <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{log.timestamp}</span>
                </div>
                <div style={{ marginTop: '0.2rem', color: '#e2e8f0' }}>{log.message}</div>
                {log.componentStack && (
                  <pre style={{ margin: '0.25rem 0 0 0', fontSize: '0.7rem', color: '#94a3b8', overflowX: 'auto' }}>
                    {log.componentStack.trim().split('\n').slice(0, 3).join('\n')}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
