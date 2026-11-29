import { useState, useCallback, useRef, useEffect, memo } from 'react';
import { INITIAL_ORDERS, type Order } from './types';

interface OrderRowProps {
  order: Order;
  onCancel: (id: string) => void;
}

/**
 * ---------------------------------------------------------------------------
 * CORRECT arePropsEqual COMPARATOR
 * ---------------------------------------------------------------------------
 * Return TRUE if props are EQUAL (skip render).
 * Return FALSE if props are DIFFERENT (trigger render).
 */
function arePropsEqual(prevProps: OrderRowProps, nextProps: OrderRowProps): boolean {
  // 1. Check callback referential equality
  if (prevProps.onCancel !== nextProps.onCancel) {
    return false; // Callback changed -> re-render
  }

  // 2. Check order object properties
  const prevOrder = prevProps.order;
  const nextOrder = nextProps.order;

  return (
    prevOrder.id === nextOrder.id &&
    prevOrder.price === nextOrder.price &&
    prevOrder.quantity === nextOrder.quantity &&
    prevOrder.type === nextOrder.type &&
    prevOrder.lastUpdated === nextOrder.lastUpdated
  );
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

export function Solution() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [tickerCount, setTickerCount] = useState(0);

  // ✅ 1. Stable callback reference via functional updater:
  // Empty dependency array `[]` ensures `handleCancel` reference never changes across lifetime!
  const handleCancel = useCallback((id: string) => {
    setOrders((prevOrders) => prevOrders.filter((o) => o.id !== id));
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
            <h4>Live Order Book (Optimized with React.memo & Stable Callbacks)</h4>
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
