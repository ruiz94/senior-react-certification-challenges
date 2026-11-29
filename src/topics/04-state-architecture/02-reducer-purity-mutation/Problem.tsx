import React, { useReducer, useState } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 4.2: REDUCER PURITY & THE IN-PLACE MUTATION TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are debugging an enterprise Checkout Ledger reducer.
 * Customers are complaining about several severe bugs:
 * 
 * 1. UI Freeze on Quantity Change:
 *    Click "+" or "-" on any cart item.
 *    Notice that the quantity on the screen NEVER changes!
 *    Why? The reducer mutated the item in place (`item.quantity = ...`) and returned
 *    the existing `state` object. React compares `Object.is(prevState, nextState)`,
 *    sees the exact same reference, and skips re-rendering entirely!
 * 
 * 2. UI Freeze on Item Removal:
 *    Click "Remove" on an item. The item stays visible because `state.items.splice()`
 *    mutated the array in place and returned `state`.
 * 
 * 3. Non-Deterministic / Side-Effect Infested Reducer:
 *    Look at `case 'APPLY_DISCOUNT':` inside `cartReducer`.
 *    The developer called `Math.random()` and `localStorage.setItem()` directly inside
 *    the reducer!
 *    Reducers MUST be pure, deterministic functions `(state, action) => newState`.
 * 
 * 4. Switch-Case Scope Collisions:
 *    Declaring variables without `{ ... }` block scopes inside `case` statements
 *    causes variable hoisting collisions in TypeScript.
 * 
 * 🎯 YOUR MISSION:
 * Refactor `cartReducer` to be 100% pure, deterministic, and immutable:
 * 
 * 1. Return fresh array and object copies:
 *    - `UPDATE_QUANTITY`: Use `state.items.map(...)` and `{ ...item, quantity }`.
 *    - `REMOVE_ITEM`: Use `state.items.filter(...)`.
 * 
 * 2. Eliminate side-effects and non-determinism from the reducer:
 *    - Remove `localStorage.setItem` and `Math.random` from the reducer.
 *    - Pass pre-calculated deterministic values (`discountPercentage`) in the action payload.
 * 
 * 3. Wrap each `case` statement in curly braces `{ ... }` for isolated lexical scoping.
 * 
 * 4. Verify:
 *    - Clicking "+" and "-" immediately updates the quantity and total cost.
 *    - Clicking "Remove" instantly removes the item from the DOM.
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 📦 TYPES & DATA
// ============================================================================

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  discount: number; // percentage (0 to 1)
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
// 🔴 BROKEN & IMPURE REDUCER
// ============================================================================

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'UPDATE_QUANTITY': {
      // 🔴 BUG #1: In-place mutation!
      // const target = state.items.find((i) => i.id === action.id);
      // if (target) {
      //   target.quantity = Math.max(1, action.quantity); // Mutating existing object!
      // }
      const updatedItems = state.items.map(item => item.id === action.id ? { ...item, quantity: action.quantity } : item);
      return { ...state, items: updatedItems };
    }

    case 'REMOVE_ITEM': {
      // 🔴 BUG #2: In-place array mutation!
      // const index = state.items.findIndex((i) => i.id === action.id);
      // if (index !== -1) {
      //   state.items.splice(index, 1); // Mutating array in place!
      // }
      const updatedItems = state.items.filter(item => item.id !== action.id);
      return { ...state, items: updatedItems }; // 🔴 Returning same reference skips re-render!
    }

    case 'APPLY_DISCOUNT': {
      // // 🔴 BUG #3: Side effects and non-determinism inside a reducer!
      // localStorage.setItem('cart_discount_code', 'PROMO_APPLIED');
      // const randomBonus = Math.random() > 0.5 ? 0.05 : 0; // Impure non-deterministic calculation!
      return {
        ...state,
        discount: action.discount,
      };
    }

    default: {
      return state;
    }
  }
}

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo)
// ============================================================================

const applyPromo = (): number => {
  localStorage.setItem('cart_discount_code', 'PROMO_APPLIED');
  const randomBonus = Math.random() > 0.5 ? 0.05 : 0;
  return randomBonus;
}
export function Problem() {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART);
  const [promoApplied, setPromoApplied] = useState(false);

  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = subtotal * state.discount;
  const total = subtotal - discountAmount;

  const handleApplyPromo = () => {
    // Deterministic payload should be generated here before dispatch
    const bonus = applyPromo();
    dispatch({ type: 'APPLY_DISCOUNT', discount: 0.15 + bonus });
    setPromoApplied(true);
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🛒 Enterprise Cart Ledger (Mutation Bugs)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Notice how clicking "+" or "-" or "Remove" does not update the UI because of in-place mutation.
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

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Does clicking <strong>"+"</strong> or <strong>"-"</strong> immediately update the item quantity and total price?
          </li>
          <li>
            Does clicking <strong>"Remove"</strong> immediately remove the item from the UI?
          </li>
          <li>
            Are all mutations replaced with immutable state updates (<code>.map()</code>, <code>.filter()</code>)?
          </li>
          <li>
            Are side-effects (<code>localStorage</code>, <code>Math.random</code>) removed from <code>cartReducer</code>?
          </li>
        </ul>
      </div>
    </div>
  );
}
