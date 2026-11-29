import React, { useReducer, useState } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 4.2: REDUCER PURITY & IMMUTABILITY
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Immutability & Reference Equality:
 *    Always return brand new array and object instances (`.map()`, `.filter()`,
 *    `{ ...state }`). React's `Object.is` check detects the change and schedules
 *    a re-render immediately.
 * 2. Mathematical Purity:
 *    Given the exact same `(state, action)`, the reducer MUST return the exact
 *    same output without side-effects (`localStorage`, `Math.random`, `Date.now()`).
 * 3. Lexical Scoping:
 *    Wrapping `case` blocks in `{ ... }` isolates local variables and prevents
 *    variable declaration collisions.
 * ---------------------------------------------------------------------------
 */

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  discount: number;
}

export type CartAction =
  | { type: 'UPDATE_QUANTITY'; id: string; quantity: number }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'APPLY_DISCOUNT'; discount: number };

const INITIAL_CART: CartState = {
  discount: 0,
  items: [
    { id: 'item-1', name: 'Mechanical Keychron Keyboard', price: 110, quantity: 1 },
    { id: 'item-2', name: 'Ergonomic Vertical Mouse', price: 75, quantity: 2 },
    { id: 'item-3', name: 'USB-C Magnetic Docking Hub', price: 130, quantity: 1 },
  ],
};

// ============================================================================
// ✅ PURE & IMMUTABLE REDUCER
// ============================================================================

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'UPDATE_QUANTITY': {
      // ✅ Immutable map returns a fresh array and updated item copies
      const nextItems = state.items.map((item) =>
        item.id === action.id
          ? { ...item, quantity: Math.max(1, action.quantity) }
          : item
      );
      return { ...state, items: nextItems };
    }

    case 'REMOVE_ITEM': {
      // ✅ Immutable filter returns a fresh array excluding the deleted item
      const nextItems = state.items.filter((item) => item.id !== action.id);
      return { ...state, items: nextItems };
    }

    case 'APPLY_DISCOUNT': {
      // ✅ Pure transformation with zero side effects or random numbers
      return {
        ...state,
        discount: action.discount,
      };
    }

    default:
      return state;
  }
}

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo verifying all criteria)
// ============================================================================

export function Solution() {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART);
  const [promoApplied, setPromoApplied] = useState(false);

  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = subtotal * state.discount;
  const total = subtotal - discountAmount;

  const handleApplyPromo = () => {
    // Side-effects (like storage or analytics) happen in event handlers, NOT inside the reducer
    localStorage.setItem('cart_discount_code', 'PROMO15');
    dispatch({ type: 'APPLY_DISCOUNT', discount: 0.15 });
    setPromoApplied(true);
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🛒 Enterprise Cart Ledger (Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Pure immutable state updates ensure instantaneous UI responsiveness.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 10, border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {state.items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem 1rem',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: 8,
              }}
            >
              <div>
                <strong style={{ color: '#0f172a' }}>{item.name}</strong>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  ${item.price} each × {item.quantity} = <strong>${item.price * item.quantity}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={() => dispatch({ type: 'UPDATE_QUANTITY', id: item.id, quantity: item.quantity - 1 })}
                  style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}
                >
                  -
                </button>
                <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                <button
                  onClick={() => dispatch({ type: 'UPDATE_QUANTITY', id: item.id, quantity: item.quantity + 1 })}
                  style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}
                >
                  +
                </button>
                <button
                  onClick={() => dispatch({ type: 'REMOVE_ITEM', id: item.id })}
                  style={{ marginLeft: 8, padding: '0.3rem 0.6rem', borderRadius: 6, border: '1px solid #fecdd3', background: '#fff1f2', color: '#be123c', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600 }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          {state.items.length === 0 && (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>
              Your cart is empty.
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <button
              onClick={handleApplyPromo}
              disabled={promoApplied}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: promoApplied ? '#dcfce7' : '#ffffff',
                color: promoApplied ? '#166534' : '#0f172a',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: promoApplied ? 'default' : 'pointer',
              }}
            >
              {promoApplied ? '✓ 15% Promo Applied' : '🎁 Apply 15% Promo Code'}
            </button>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Subtotal: ${subtotal.toFixed(2)}
            </div>
            {state.discount > 0 && (
              <div style={{ fontSize: '0.85rem', color: '#16a34a' }}>
                Discount ({(state.discount * 100).toFixed(0)}%): -${discountAmount.toFixed(2)}
              </div>
            )}
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
              Total: ${total.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>Immutable array updates via <code>.map()</code> and <code>.filter()</code> trigger instant DOM updates.</li>
          <li>All impure side-effects and non-deterministic logic purged from the reducer.</li>
          <li>Clean lexical block scopes around each <code>case</code> statement.</li>
        </ul>
      </div>
    </div>
  );
}
