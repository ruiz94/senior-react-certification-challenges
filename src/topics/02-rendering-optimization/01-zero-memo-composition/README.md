# Challenge 2.1: Zero-Memoization Optimization (Composition Patterns)

> **Topic:** Rendering Optimization & React Compiler  
> **Target File to Edit:** [`src/topics/02-rendering-optimization/01-zero-memo-composition/Problem.tsx`](./Problem.tsx)  
> **Reference Solution:** [`src/topics/02-rendering-optimization/01-zero-memo-composition/Solution.tsx`](./Solution.tsx)

---

## 🎯 The Scenario & Symptoms

You are reviewing an analytics dashboard. The page has:
1. **Interactive Controls:** A color theme picker and an active zoom slider.
2. **An Expensive Visualization Tree (`ExpensiveAnalyticsTree`):** A computationally heavy component that renders complex data points and takes ~60-80ms per render pass.

### The Bug / Bottleneck:
Every time you move the slider or change the theme color, the **entire `ExpensiveAnalyticsTree` re-renders synchronously**!
Dragging the slider stutters, drops frames, and burns CPU.

---

## 🛑 The Senior Challenge Constraint

In technical interviews and senior certifications, candidates often rush to plaster `React.memo()`, `useMemo()`, and `useCallback()` all over the codebase. 

While manual memoization works, it introduces:
- Cache memory overhead.
- Fragile dependency arrays and stale closure bugs.
- Noise and maintenance burden.

> [!IMPORTANT]
> **Strict Acceptance Constraint:**  
> You must optimize this dashboard so `ExpensiveAnalyticsTree` **NEVER re-renders** when the zoom slider or theme color changes, **WITHOUT using `useMemo()`, `useCallback()`, or `React.memo()`!**

---

## 🧠 The 2 Architectural Principles to Apply

### 1. Lift Content Up / Pass as `children`
When a parent component re-renders due to local state, React checks its JSX children. If the children were instantiated in an ancestor component and passed down as `children` (or as JSX props), their object reference (`props.children`) **does not change**! React skips reconciling them automatically.

```tsx
// Parent re-renders 'count', but 'children' was created outside, so it is skipped!
function CounterWrapper({ children }) {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>
      {children} {/* Skipped during count updates! */}
    </div>
  );
}
```

### 2. Move State Down
If state is only needed by a small interactive widget (e.g. the zoom slider), isolate that state into a local leaf component. The parent component remains pure and static.

---

## 📋 Acceptance Criteria

Edit [`Problem.tsx`](./Problem.tsx) to achieve the following:

- [ ] **Zero Unnecessary Re-renders:** Moving the zoom slider or changing the theme must **NOT** cause `ExpensiveAnalyticsTree` to re-render. Check the "Render Count" badge on the tree—it must remain at **1**!
- [ ] **Smooth 60 FPS Slider:** Dragging the slider must feel instantaneous with zero frame stutter.
- [ ] **No Memoization Hooks:** Accomplish this with **ZERO** `React.memo()`, **ZERO** `useMemo()`, and **ZERO** `useCallback()`. Pure JSX architecture and component composition only!
