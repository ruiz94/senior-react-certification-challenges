# Challenge 2.2: React.memo & The Inverted `arePropsEqual` Trap

> **Topic:** Rendering Optimization & React Compiler  
> **Target File to Edit:** [`src/topics/02-rendering-optimization/02-are-props-equal-trap/Problem.tsx`](./Problem.tsx)  
> **Reference Solution:** [`src/topics/02-rendering-optimization/02-are-props-equal-trap/Solution.tsx`](./Solution.tsx)

---

## 🎯 The Scenario & Symptoms

You are maintaining an active order book for a crypto/stock trading terminal. Orders stream in and price ticks fire frequently.

When you click **"⚡ Update BTC Price ($92,450 ⇄ $94,800)"**:
1. **The Price Freeze:** The BTC row **never changes its price in the DOM**! It remains frozen at `$92,450`.
2. **Cascading Re-renders:** Every other row in the table (ETH, SOL, NVDA, AAPL) increments its **Render Count** from 1 to 2, 3, 4... even though their prices never changed!

---

## 🔍 Root Cause Analysis (Senior Deep Dive)

### Trap 1: Inverted Boolean in `arePropsEqual`
Developers transitioning from class components to modern React often confuse `shouldComponentUpdate` with `arePropsEqual`:

| API | Return `true` Means... | Return `false` Means... |
| :--- | :--- | :--- |
| **Class `shouldComponentUpdate`** | Props/State changed → **RE-RENDER** | Nothing changed → **SKIP** |
| **`React.memo(Component, arePropsEqual)`** | Props are equal → **SKIP RENDER** | Props changed → **RE-RENDER** |

In [`Problem.tsx`](./Problem.tsx), the developer wrote:
```ts
if (prevProps.order.price !== nextProps.order.price) {
  return true; // 🔴 TRAP! Tells React: "Skip render!"
}
```
When the price changed, it returned `true`, causing React to **freeze the UI with stale data**!

### Trap 2: Unstable Callback Dependencies
In the parent:
```ts
const handleCancel = useCallback((id: string) => {
  setOrders(orders.filter(o => o.id !== id));
}, [orders]); // 🔴 TRAP: Depends on `orders`!
```
Every time any order updates, `orders` changes reference. That destroys and recreates `handleCancel`, breaking shallow equality for **all** memoized children!

---

## 📋 Acceptance Criteria

Edit [`Problem.tsx`](./Problem.tsx) to achieve:

- [ ] **Fix Inverted Comparator Logic:**
  - Return `true` only when props are identical (skip render).
  - Return `false` when prices or properties change (trigger render).
- [ ] **Price Updates Instantly:**
  - Clicking "Update BTC Price" must visually change the BTC price to `$94,800` immediately.
- [ ] **Strict Isolation of Re-renders:**
  - When BTC updates, **only the BTC row** should re-render.
  - All other rows (ETH, SOL, NVDA, AAPL, GOOGL) must remain at **Renders: 1**!
- [ ] **Stabilize Callbacks:**
  - Use a functional state updater (`setOrders(prev => prev.filter(...))`) with an empty dependency array (`[]`) to keep `handleCancel`'s reference stable across the lifetime of the component.
