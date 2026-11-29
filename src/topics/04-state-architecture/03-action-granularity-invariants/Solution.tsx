import React, { useReducer } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 4.3: ELIMINATING IMPOSSIBLE STATES WITH STATE MACHINES
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Discriminated Union Finite State Machine:
 *    Represent mutually exclusive states as discrete types tagged with `status`.
 *    Impossible combinations like `{ status: 'processing', status: 'error' }`
 *    are physically impossible at both compile time and runtime.
 * 2. Coarse-Grained Domain Actions:
 *    Dispatch a single intentional action (`PAYMENT_STARTED`, `PAYMENT_SUCCEEDED`)
 *    rather than a waterfall of micro-setters.
 * 3. Pattern Matching in UI:
 *    Switching or branching on `state.status` ensures each screen state is
 *    rendered in complete isolation with zero banner collisions.
 * ---------------------------------------------------------------------------
 */

export type PaymentState =
  | { status: 'idle' }
  | { status: 'processing'; step: string }
  | { status: 'success'; transactionId: string }
  | { status: 'error'; message: string };

export type PaymentAction =
  | { type: 'PAYMENT_STARTED'; step: string }
  | { type: 'PAYMENT_SUCCEEDED'; transactionId: string }
  | { type: 'PAYMENT_FAILED'; message: string }
  | { type: 'RESET' };

const INITIAL_STATE: PaymentState = { status: 'idle' };

export function paymentReducer(state: PaymentState, action: PaymentAction): PaymentState {
  switch (action.type) {
    case 'PAYMENT_STARTED': {
      // ✅ Instantly transitions from idle or error to processing with zero lingering flags
      return { status: 'processing', step: action.step };
    }
    case 'PAYMENT_SUCCEEDED': {
      return { status: 'success', transactionId: action.transactionId };
    }
    case 'PAYMENT_FAILED': {
      return { status: 'error', message: action.message };
    }
    case 'RESET': {
      return { status: 'idle' };
    }
    default:
      return state;
  }
}

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo verifying all criteria)
// ============================================================================

export function Solution() {
  const [state, dispatch] = useReducer(paymentReducer, INITIAL_STATE);

  const handlePaySuccess = () => {
    dispatch({ type: 'PAYMENT_STARTED', step: 'Authorizing card with Stripe...' });

    setTimeout(() => {
      dispatch({ type: 'PAYMENT_SUCCEEDED', transactionId: `txn_${Date.now().toString(36)}` });
    }, 600);
  };

  const handlePayFailure = () => {
    dispatch({ type: 'PAYMENT_STARTED', step: 'Authorizing card with Stripe...' });

    setTimeout(() => {
      dispatch({ type: 'PAYMENT_FAILED', message: 'Card declined: Insufficient credit limit.' });
    }, 600);
  };

  const handleRetry = () => {
    // ✅ Single coarse-grained action transitions cleanly back to processing!
    dispatch({ type: 'PAYMENT_STARTED', step: 'Retrying authorization...' });

    setTimeout(() => {
      dispatch({ type: 'PAYMENT_SUCCEEDED', transactionId: `txn_${Date.now().toString(36)}` });
    }, 600);
  };

  return (
    <div style={{ maxWidth: 650, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          💳 Enterprise Payment Gateway (State Machine Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Discriminated union state machine eliminates impossible states completely.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #cbd5e1' }}>
        {/* Order Details Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
          <span style={{ fontWeight: 600, color: '#334155' }}>Annual Pro Subscription</span>
          <span style={{ fontWeight: 700, color: '#0f172a' }}>$499.00 USD</span>
        </div>

        {/* Unambiguous mutually exclusive screen states */}
        {state.status === 'processing' && (
          <div style={{ padding: '0.75rem', background: '#e0f2fe', color: '#0369a1', borderRadius: 6, marginBottom: '0.75rem', fontSize: '0.88rem', fontWeight: 600 }}>
            ⏳ {state.step}
          </div>
        )}

        {state.status === 'error' && (
          <div style={{ padding: '0.75rem', background: '#fee2e2', color: '#991b1b', borderRadius: 6, marginBottom: '0.75rem', fontSize: '0.88rem' }}>
            <strong>❌ Error:</strong> {state.message}
          </div>
        )}

        {state.status === 'success' && (
          <div style={{ padding: '0.75rem', background: '#dcfce7', color: '#166534', borderRadius: 6, marginBottom: '0.75rem', fontSize: '0.88rem' }}>
            🎉 <strong>Payment Successful!</strong> Transaction ID: <code>{state.transactionId}</code>
          </div>
        )}

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          {state.status === 'idle' && (
            <>
              <button
                onClick={handlePaySuccess}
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
                ⚡ Authorize Payment ($499.00)
              </button>
              <button
                onClick={handlePayFailure}
                style={{
                  background: '#f1f5f9',
                  color: '#475569',
                  border: '1px solid #cbd5e1',
                  borderRadius: 6,
                  padding: '0.5rem 1rem',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                Simulate Card Failure
              </button>
            </>
          )}

          {state.status === 'error' && (
            <button
              onClick={handleRetry}
              style={{
                background: '#ea580c',
                color: '#ffffff',
                border: 'none',
                borderRadius: 6,
                padding: '0.5rem 1rem',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              🔄 Retry & Pay ($499.00)
            </button>
          )}

          {state.status === 'success' && (
            <button
              onClick={() => dispatch({ type: 'RESET' })}
              style={{
                background: '#f1f5f9',
                color: '#475569',
                border: '1px solid #cbd5e1',
                borderRadius: 6,
                padding: '0.5rem 1rem',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Reset Gateway
            </button>
          )}
        </div>
      </div>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>Discriminated union guarantees mutually exclusive states (impossible states prevented).</li>
          <li>Single coarse-grained actions eliminate intermediate inconsistent renders.</li>
          <li>Retrying immediately clears old error messages without flickering.</li>
        </ul>
      </div>
    </div>
  );
}
