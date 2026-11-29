import { useState, useCallback, useRef, useEffect, memo } from 'react';
import { INITIAL_ORDERS, type Order } from './types';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 2.2: React.memo & THE INVERTED arePropsEqual TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are maintaining a high-frequency trading order book.
 * Click the button "⚡ Update BTC Price ($92,450 -> $94,800)".
 * 
 * Notice the two catastrophic bugs:
 * 
 * BUG 1 (The UI Freeze):
 *   Look at the BTC row: The price NEVER updates in the UI! It is stuck at $92,450.
 *   Why? The developer wrote a custom `arePropsEqual` comparator for `React.memo`,
 *   but they confused it with class component `shouldComponentUpdate`!
 * 
 * BUG 2 (Cascading Re-renders):
 *   Look at the "Render Count" on the other rows (ETH, SOL, NVDA).
 *   Even though their prices didn't change, their render counts keep increasing!
 *   Why? Parent callback props and inline handlers are breaking referential identity.
 * 
 * 🎯 YOUR MISSION:
 * 1. Fix the inverted boolean logic in `arePropsEqual`:
 *    - In `React.memo(Component, arePropsEqual)`, returning `true` means:
 *      "Props ARE EQUAL -> SKIP re-render"!
 *    - Returning `false` means:
 *      "Props CHANGED -> RE-RENDER"!
 * 2. Stabilize the `onCancel` callback using a functional state updater:
 *    - Eliminate `[orders]` from `useCallback` dependency array by using
 *      `setOrders(prev => prev.filter(...))`.
 *    - Avoid inline closures like `onCancel={() => handleCancel(order.id)}` in JSX.
 * 3. Verify:
 *    - Clicking "Update BTC Price" updates BTC price to $94,800 immediately.
 *    - ALL OTHER ROWS (ETH, SOL, etc.) remain at **Render Count: 1**!
 * ---------------------------------------------------------------------------
 */

interface OrderRowProps {
  order: Order;
  onCancel: (id: string) => void;
}

// 🔴 BUG #1: Inverted logic in arePropsEqual
function arePropsEqual(prevProps: OrderRowProps, nextProps: OrderRowProps): boolean {
  // The developer thought: "If the price changed, return true to trigger a render!"
  // ⚠️ TRAP: In React.memo, TRUE means "Skip render"!
  if (prevProps.order.price !== nextProps.order.price || prevProps.onCancel !== nextProps.onCancel) {
    return false; // 🔴 Causes price to freeze!
  }

  // They also forgot to compare onCancel referential equality:
  return true;
}

const OrderRow = memo(function OrderRow({ order, onCancel }: OrderRowProps) {
  const badgeRef = useRef<HTMLSpanElement>(null);
  const rendersRef = useRef(0);

  useEffect(() => {
    rendersRef.current++;
    if (badgeRef.current) {
      const isUnnecessary = rendersRef.current > 1;
      badgeRef.current.textContent = `Renders: ${rendersRef.current}`;
      badgeRef.current.style.background = isUnnecessary ? '#fee2e2' : '#dcfce7';
      badgeRef.current.style.color = isUnnecessary ? '#991b1b' : '#166534';
    }

    return () => {
      rendersRef.current = 0;
    }
  });

  return (
    <div className="order-row">
      <div className="order-main">
        <span className={`order-type ${order.type.toLowerCase()}`}>{order.type}</span>
        <strong>{order.symbol}</strong>
        <span className="order-price">${order.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        <span className="order-qty">Qty: {order.quantity}</span>
        <span className="order-time">{order.lastUpdated}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span ref={badgeRef} className="badge" style={{ background: '#dcfce7', color: '#166534' }}>
          Renders: 1
        </span>
        {/* 🔴 BUG #2: Passing inline arrow function will break shallow equality */}
        <button
          className="cancel-btn"
          onClick={() => onCancel(order.id)}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}, arePropsEqual);

export function Problem() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [tickerCount, setTickerCount] = useState(0);

  // 🔴 BUG #3: useCallback depends on `orders`, destroying callback reference every tick!
  const handleCancel = useCallback((id: string) => {
    setOrders(prevOrders => prevOrders.filter((o) => o.id !== id));
  }, []);

  const updateBtcPrice = () => {
    setTickerCount((c) => c + 1);
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.symbol === 'BTC/USD') {
          return {
            ...ord,
            price: ord.price === 92450 ? 94800 : 92450,
            lastUpdated: new Date().toLocaleTimeString(),
          };
        }
        return ord;
      })
    );
  };

  const addRandomOrder = () => {
    const newId = `ord-${Date.now().toString().slice(-4)}`;
    setOrders((prev) => [
      ...prev,
      {
        id: newId,
        symbol: 'DOGE/USD',
        price: 0.38,
        quantity: 500,
        type: 'BUY',
        lastUpdated: new Date().toLocaleTimeString(),
      },
    ]);
  };

  return (
    <div className="challenge-container">
      <div className="controls-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h4>Live Order Book (High Frequency Ticker)</h4>
            <small style={{ color: 'var(--text)' }}>
              Ticks dispatched: <strong>{tickerCount}</strong>
            </small>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="nav-tab active" onClick={updateBtcPrice}>
              ⚡ Update BTC Price ($92,450 ⇄ $94,800)
            </button>
            <button className="nav-tab" onClick={addRandomOrder}>
              ➕ Add Order
            </button>
          </div>
        </div>
      </div>

      <div className="order-list">
        {orders.map((order) => (
          /* 🔴 Notice the props passed to OrderRow */
          <OrderRow
            key={order.id}
            order={order}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
