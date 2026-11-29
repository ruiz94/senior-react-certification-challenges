import React, { useState, Component, type ReactNode } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 8.2: ASYNC & EVENT HANDLER ERROR BRIDGING
 * ---------------------------------------------------------------------------
 * 
 * Key Architectural Concepts:
 * 1. Why Event Handler / Async Errors Escape Error Boundaries:
 *    - Error Boundaries only catch errors thrown during React's render phase,
 *      lifecycle methods, and constructor.
 *    - When an async promise rejects inside an `onClick` or `setTimeout`, React
 *      is NOT rendering, so the error bubbles to the global window environment.
 * 
 * 2. The Bridge Pattern (`useErrorBoundaryBridge`):
 *    - React state setter callbacks execute during the render phase.
 *    - By throwing the error inside a state setter updater:
 *      `setThrower(() => { throw error; })`
 *      React executes that function during its next render pass!
 *    - The throw occurs strictly inside the render loop, allowing the nearest
 *      Error Boundary to intercept it gracefully!
 * ---------------------------------------------------------------------------
 */

interface ErrorBoundaryProps {
  fallback: (error: Error, reset: () => void) => ReactNode;
  onReset?: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class BankErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.info('[BankErrorBoundary Caught]:', error.message, errorInfo.componentStack);
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return this.props.fallback(this.state.error, this.reset);
    }
    return this.props.children;
  }
}

// ============================================================================
// ✅ SOLUTION: useErrorBoundaryBridge Hook
// ============================================================================

export function useErrorBoundaryBridge() {
  const [, setThrower] = useState();

  const showBoundary = (error: unknown) => {
    setThrower(() => {
      // ✅ Scheduled to execute inside React's render phase
      throw error;
    });
  };

  return { showBoundary };
}

// ============================================================================
// Async Banking API
// ============================================================================

async function executeWireApi(iban: string, amount: number): Promise<{ transactionId: string }> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  if (!iban.startsWith('US') && !iban.startsWith('GB') && !iban.startsWith('DE')) {
    throw new Error(`WireGatewayException: Unsupported routing jurisdiction for IBAN prefix "${iban.slice(0, 2)}".`);
  }

  if (amount > 5000) {
    throw new Error(
      `WireGatewayException: Single transaction limit ($5,000 USD) exceeded. Requested: $${amount.toLocaleString()}. Tier-2 KYC authorization required.`
    );
  }

  return { transactionId: 'TX-' + Math.random().toString(36).substring(2, 10).toUpperCase() };
}

// ============================================================================
// Wire Transfer Form (Solution)
// ============================================================================

function WireTransferForm() {
  const [iban, setIban] = useState('DE89370400440532013000');
  const [amount, setAmount] = useState(7500);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastTxId, setLastTxId] = useState<string | null>(null);

  // ✅ Consume the bridge hook
  const { showBoundary } = useErrorBoundaryBridge();

  const handleExecute = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setLastTxId(null);

    try {
      const res = await executeWireApi(iban, Number(amount));
      setLastTxId(res.transactionId);
      setIsProcessing(false);
    } catch (err: unknown) {
      setIsProcessing(false);
      // ✅ Forward async exception to the render loop!
      showBoundary(err);
    }
  };

  return (
    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h4 style={{ margin: 0, color: '#0f172a' }}>🌐 SWIFT / SEPA Wire Transfer (Solution)</h4>
        <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', background: '#dcfce7', color: '#166534', borderRadius: '4px', fontWeight: 600 }}>
          BRIDGE ACTIVE
        </span>
      </div>

      <form onSubmit={handleExecute} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
            Recipient IBAN:
          </label>
          <input
            type="text"
            value={iban}
            onChange={(e) => setIban(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #94a3b8', fontFamily: 'monospace', fontSize: '0.85rem' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
            Amount (USD) — Note: &gt; $5,000 triggers gateway rejection:
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #94a3b8', fontSize: '0.9rem' }}
          />
        </div>

        <button
          type="submit"
          disabled={isProcessing}
          style={{
            marginTop: '0.5rem',
            padding: '0.6rem 1rem',
            background: isProcessing ? '#94a3b8' : '#2563eb',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 600,
            cursor: isProcessing ? 'not-allowed' : 'pointer',
          }}
        >
          {isProcessing ? '⏳ Transmitting over SWIFT Gateway...' : `Execute International Wire ($${amount.toLocaleString()})`}
        </button>
      </form>

      {lastTxId && (
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#dcfce7', border: '1px solid #86efac', borderRadius: '6px', color: '#166534', fontSize: '0.85rem' }}>
          ✅ Wire successfully routed! Settlement Reference: <strong>{lastTxId}</strong>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Interactive Playground Harness
// ============================================================================

export function Solution() {
  const [resetCount, setResetCount] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ background: '#f0fdf4', padding: '0.85rem', borderRadius: '8px', borderLeft: '4px solid #10b981', fontSize: '0.85rem', color: '#14532d' }}>
        <strong>Solution Active:</strong> When the async wire rejection occurs, <code>showBoundary(err)</code> schedules a render-phase throw that is immediately caught by <code>&lt;BankErrorBoundary&gt;</code>!
      </div>

      <div style={{ border: '2px dashed #10b981', padding: '1rem', borderRadius: '8px', background: '#f8fafc' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#15803d', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
          Boundary Guarded Zone (&lt;BankErrorBoundary&gt;)
        </div>

        <BankErrorBoundary
          key={resetCount}
          onReset={() => setResetCount((c) => c + 1)}
          fallback={(error, reset) => (
            <div style={{ padding: '1.25rem', background: '#fef2f2', border: '1px solid #fecdd3', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>🛡️</span>
                <h4 style={{ margin: 0, color: '#991b1b' }}>Bank Error Boundary Intercepted Failure</h4>
              </div>
              <p style={{ margin: '0 0 1rem 0', color: '#b91c1c', fontSize: '0.85rem', lineHeight: 1.5 }}>
                {error.message}
              </p>
              <button
                onClick={reset}
                style={{
                  padding: '0.4rem 0.9rem',
                  background: '#b91c1c',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                🔄 Reset Wire Form & Dismiss Error
              </button>
            </div>
          )}
        >
          <WireTransferForm />
        </BankErrorBoundary>
      </div>
    </div>
  );
}
