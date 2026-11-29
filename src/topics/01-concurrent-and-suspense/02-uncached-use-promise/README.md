# Challenge 1.2: The Uncached `use(Promise)` Infinite Loop Trap

> **Topic:** Concurrent React & Suspense (React 19)  
> **Target File to Edit:** [`src/topics/01-concurrent-and-suspense/02-uncached-use-promise/Problem.tsx`](./Problem.tsx)  
> **Reference Solution:** [`src/topics/01-concurrent-and-suspense/02-uncached-use-promise/Solution.tsx`](./Solution.tsx)

---

## 🎯 The Scenario & Symptoms

You are building a user profile dashboard using React 19's native `use()` API to read Promises directly inside render.

When you mount the component:
1. **Network Request Spike:** The request counter spikes rapidly (`1, 2, 3, 4, 5...`).
2. **Infinite Suspense Loop:** The `<Suspense fallback={...}>` never resolves to the actual component. The browser tab threatens to freeze or crash.
3. **Safety Circuit Breaker Fires:** The app halts rendering once 15 requests are triggered to protect your browser.

---

## 🔍 The Root Cause (Senior Deep Dive)

Here is the exact lifecycle breakdown of why uncached promises break:

```text
1. React begins initial render of <UserCard userId="user-1" />
2. Inside UserCard: `const user = use(fetchUserData(userId));`
   -> fetchUserData creates a BRAND NEW Promise instance (Promise #1)
3. use(Promise #1) checks the status: Promise #1 is pending!
4. React suspends <UserCard> and mounts <Suspense fallback={<Loading />} />
5. After 800ms, Promise #1 resolves with the user data.
6. React discards the suspended attempt and RETRIES rendering <UserCard> from scratch!
7. <UserCard> executes line 1 again: `const user = use(fetchUserData(userId));`
   -> fetchUserData creates ANOTHER BRAND NEW Promise instance (Promise #2)!
8. use(Promise #2) checks the status: Promise #2 is pending!
9. React suspends AGAIN! (Go back to Step 4 forever)
```

---

## 📋 Acceptance Criteria

Edit [`Problem.tsx`](./Problem.tsx) to achieve the following:

- [ ] **Implement Promise Caching:** Ensure repeated renders for the same `userId` reuse the same Promise instance (e.g. using a `Map` cache or memoized resource getter).
- [ ] **Halt Infinite Requests:** Switching users or toggling checkboxes should only trigger **1 request** per unique resource.
- [ ] **Conditional Data Fetching:** Demonstrate that `use()` can be called conditionally:
  - If `showPermissions` is unchecked, zero permission requests should be made.
  - If `showPermissions` is checked, fetch and unwrap permissions with `use()`.
- [ ] **Proper Suspense Granularity:** Ensure `<Suspense>` handles loading states cleanly without layout thrashing.

---

## 🧠 Senior Certification Questions

### Question 1: How does `use()` differ from traditional React Hooks (`useState`, `useEffect`) regarding the Rules of Hooks?
* Standard hooks **cannot** be called inside `if` statements, loops, or nested functions because React tracks them by call order.
* `use()` is an exception: it **can** be called conditionally and inside loops! You can write `if (condition) { const data = use(promise); }`.

### Question 2: Why does React discard the component state when an initial mount suspends?
* React treats renders that suspend before completing their first mount as ephemeral. State initialized during a suspended render is discarded, and the component tree is retried fresh from scratch once the Promise resolves.
