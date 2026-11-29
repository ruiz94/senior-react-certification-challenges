# Challenge 1.1: Janky Input vs. Heavy Computation

> **Topic:** Concurrent React & Suspense  
> **Target File to Edit:** [`src/topics/01-concurrent-and-suspense/01-janky-input/Problem.tsx`](./Problem.tsx)  
> **Reference Solution:** [`src/topics/01-concurrent-and-suspense/01-janky-input/Solution.tsx`](./Solution.tsx)

---

## 🎯 The Scenario & Symptoms

You are inspecting an internal company directory. When typing rapidly in the search input (e.g., typing `"Senior Engineer"` quickly), you notice:
1. **Input stutter & frozen cursor:** The text cursor freezes and keystrokes appear in delayed chunks instead of appearing instantaneously as you type.
2. **Blocked main thread:** React is executing a synchronous render of 300+ detailed cards on every single keystroke.
3. **No visual feedback:** The user cannot tell if the app has hung or is still processing their search.

---

## 📋 Acceptance Criteria

To complete this challenge, edit [`Problem.tsx`](./Problem.tsx) so that:

- [ ] **Instant Keystroke Responsiveness:** Typing in the search input remains at 60fps with zero latency, even when typing fast.
- [ ] **Concurrent Background Processing:** The heavy list filtering and rendering does *not* block the input paint. Use either `useDeferredValue` or `useTransition`.
- [ ] **Stale UI Indication:** Provide clear visual feedback to the user while background rendering is in progress (e.g., dimming the list to 50% opacity and/or displaying a pending status badge).
- [ ] **No Dropped Keystrokes:** All keystrokes must be registered cleanly in the input.

---

## 🧠 Senior Certification Deep Dive

### Question 1: Why is `useDeferredValue` or `useTransition` superior to `lodash.debounce`?
* **Debounce:** Introduces an artificial fixed delay (e.g., 300ms) before *anything* happens, even on super-fast devices. And when that timer expires, the synchronous render still blocks the main thread for 100ms.
* **Concurrent Transitions:** Start rendering in the background *immediately* (no artificial delay). If a new keystroke arrives while the background render is midway through, React **interrupts and discards** the stale work and switches immediately to the new keystroke. It also adapts automatically to the user's device speed.

### Question 2: When should you choose `useDeferredValue` over `useTransition`?
* **`useTransition`:** When you have access to the state update trigger (e.g. `setQuery`) and want a built-in `isPending` boolean flag.
* **`useDeferredValue`:** When you receive a value as a prop from an external source or higher up the tree where you don't control the `setState` function, or when you want to defer an entire JSX sub-tree.
