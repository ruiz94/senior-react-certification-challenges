import React, { useReducer } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 4.3: ACTION GRANULARITY & ELIMINATING IMPOSSIBLE STATES
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are auditing a critical Payment Gateway flow.
 * The previous engineer modeled the state with independent boolean flags:
 * `{ isLoading, isSuccess, isError, error, transactionId }`
 * 
 * Try clicking the buttons in the live preview:
 * 
 * 1. Click "⚡ Simulate Payment Failure (Card Declined)":
 *    - The state enters `isError: true` with error message "Card declined: Insufficient funds".
 * 
 * 2. Now click "⚡ Retry & Pay ($499.00)":
 *    - LOOK AT THE SCREEN: While loading, the previous ERROR BANNER IS STILL VISIBLE!
 *    - In fact, the state briefly becomes: `{ isLoading: true, isError: true }`!
 *      This is an **Impossible State** that causes UI flickering and conflicting banners.
 * 
 * 3. The Action Waterfall Anti-Pattern:
 *    Inspect the `handlePay` function. Notice that for a single user gesture,
 *    the handler dispatches 4 fine-grained actions in a row:
 *    `dispatch({ type: 'SET_LOADING', value: true });`
 *    `dispatch({ type: 'SET_ERROR', value: null });`
 *    `dispatch({ type: 'SET_SUCCESS', value: false });`
 *    `dispatch({ type: 'SET_STEP', step: 'charging' });`
 * 
 * 🎯 YOUR MISSION:
 * Refactor this flow into a clean Finite State Machine with coarse-grained actions:
 * 
 * 1. Model State as a Discriminated Union (Finite State Machine):
 *    ```ts
 *    export type PaymentState =
 *      | { status: 'idle' }
 *      | { status: 'processing'; step: string }
 *      | { status: 'success'; transactionId: string }
 *      | { status: 'error'; message: string };
 *    ```
 *    Impossible states become impossible by design!
 * 
 * 2. Consolidate into Coarse-Grained Domain Actions:
 *    - `PAYMENT_STARTED`: transitions directly from `idle` or `error` to `processing`.
 *    - `PAYMENT_SUCCEEDED`: transitions to `success` with `transactionId`.
 *    - `PAYMENT_FAILED`: transitions to `error` with `message`.
 *    - `RESET`: transitions back to `idle`.
 * 
 * 3. Verify:
 *    - Clicking "Retry & Pay" immediately clears the error banner when processing begins.
 *    - Clean, unambiguous UI states with zero conflicting banners!
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 🔴 BROKEN IMPLEMENTATION (Independent Booleans & Action Waterfall)
// ============================================================================

export type PaymentState =
  | { status: 'idle' }
  | { status: 'processing'; step: string }
  | { status: 'success'; transactionId: string }
  | { status: 'error'; message: string }

export type Action =
  | { type: 'PAYMENT_STARTED'; step: string }
  | { type: 'PAYMENT_SUCCEEDED'; transactionId: string }
  | { type: 'PAYMENT_FAILED'; message: string }
  | { type: 'RESET' }

const INITIAL_STATE: PaymentState = {
  status: 'idle'
};

export function paymentReducer(state: PaymentState, action: Action): PaymentState {
  switch (action.type) {
    case 'PAYMENT_STARTED': {
      return { status: 'processing', step: action.step };
    }
    case 'PAYMENT_SUCCEEDED': {
      return { status: 'success', transactionId: action.transactionId }
    }
    case 'PAYMENT_FAILED': {
      return { status: 'error', message: action.message }
    }
    case 'RESET': {
      return { status: 'idle' };
    }
    default: {
      return state;
    }
  }
}

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo)
// ============================================================================

export function Problem() {
  const [state, dispatch] = useReducer(paymentReducer, INITIAL_STATE);

  // 🔴 Action Waterfall Anti-Pattern: multiple sequential dispatches for one user intent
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

  const handleRetry = () => handlePaySuccess();

  return (
    <div style={{ maxWidth: 650, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          💳 Enterprise Payment Gateway (Impossible States)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Notice conflicting banners when simulating failure followed by retry.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #cbd5e1' }}>
        {/* Order Details Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
          <span style={{ fontWeight: 600, color: '#334155' }}>Annual Pro Subscription</span>
          <span style={{ fontWeight: 700, color: '#0f172a' }}>$499.00 USD</span>
        </div>

        {/* Conflicting UI Banners rendered based on independent flags */}
        {state.status === 'processing' && (
          <div style={{ padding: '0.75rem', background: '#e0f2fe', color: '#0369a1', borderRadius: 6, marginBottom: '0.75rem', fontSize: '0.88rem', fontWeight: 600 }}>
            ⏳ {state.step || 'Processing transaction...'}
          </div>
        )}

        {state.status === 'error' && (
          <div style={{ padding: '0.75rem', background: '#fee2e2', color: '#991b1b', borderRadius: 6, marginBottom: '0.75rem', fontSize: '0.88rem' }}>
            <strong>❌ Error:</strong> {state.message}
            {/* {state.isLoading && (
              <span style={{ display: 'block', marginTop: 4, fontWeight: 700, color: '#b91c1c' }}>
                ⚠️ IMPOSSIBLE STATE BUG: Error banner is showing while loading is TRUE!
              </span>
            )} */}
          </div>
        )}

        {state.status === 'success' && (
          <div style={{ padding: '0.75rem', background: '#dcfce7', color: '#166534', borderRadius: 6, marginBottom: '0.75rem', fontSize: '0.88rem' }}>
            🎉 <strong>Payment Successful!</strong> Transaction ID: <code>{state.transactionId}</code>
          </div>
        )}

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          {state.status !== 'success' && state.status !== 'error' && (
            <>
              <button
                onClick={handlePaySuccess}
                disabled={state.status === 'processing'}
                style={{
                  background: '#0284c7',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 6,
                  padding: '0.5rem 1rem',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: state.status === 'processing' ? 'not-allowed' : 'pointer',
                  opacity: state.status === 'processing' ? 0.6 : 1,
                }}
              >
                ⚡ Authorize Payment ($499.00)
              </button>
              <button
                onClick={handlePayFailure}
                disabled={state.status === 'processing'}
                style={{
                  background: '#f1f5f9',
                  color: '#475569',
                  border: '1px solid #cbd5e1',
                  borderRadius: 6,
                  padding: '0.5rem 1rem',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: state.status === 'processing' ? 'not-allowed' : 'pointer',
                  opacity: state.status === 'processing' ? 0.6 : 1,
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

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Are independent boolean flags replaced with a Discriminated Union state machine?
          </li>
          <li>
            When retrying after a failure, does the error banner vanish immediately as processing begins?
          </li>
          <li>
            Are fine-grained sequential dispatches replaced with coarse-grained domain actions?
          </li>
        </ul>
      </div>
    </div>
  );
}
