# Challenge 8.2: Async & Event Handler Error Bridging

## 🎯 Goal
Bridge asynchronous exceptions and event handler failures into the React render tree so that standard Error Boundaries can catch them and display fallback recovery UIs.

---

## 🔴 The Problem & Exam Trap

### 1. The Event Handler & Async Trap
A fundamental limitation tested on every Senior React exam:
> **Error Boundaries do NOT catch errors thrown inside event handlers (`onClick`, `onSubmit`) or asynchronous callbacks (`setTimeout`, `fetch()`, `Promise.then`).**

Why?
Error Boundaries catch errors that occur during **rendering, lifecycle methods, and constructors** of the components below them.
When an `onClick` fires or an async `Promise` rejects 800ms later, React is NOT in the middle of rendering that component tree! The error bubbles to the browser `window.onerror` / `unhandledrejection` instead of being caught by the `<ErrorBoundary>`.

### 2. The Bridge Pattern (`showBoundary`)
How do modern libraries like `react-error-boundary` capture async/event errors?
By scheduling a state update whose updater function throws the error **inside the React render phase**:

```tsx
export function useErrorBoundaryBridge() {
  const [, setThrower] = useState();
  return {
    showBoundary: (error: unknown) => {
      setThrower(() => {
        throw error; // Thrown during the next React render cycle!
      });
    },
  };
}
```
When `showBoundary(err)` is called inside a `catch` block, React executes the state setter during its render phase. The exception is thrown while rendering, allowing the nearest `<ErrorBoundary>` to catch it!

### 3. Alternative: React 19 Transition Actions
In React 19, async functions executed inside `startTransition(async () => { ... })` or Form Actions automatically forward thrown errors directly to the nearest Error Boundary!

---

## 📋 Acceptance Criteria
1. **Implement `useErrorBoundaryBridge`:**
   - Provide `showBoundary(error: unknown)` which triggers a render-phase throw using a state setter.
2. **Bridge the Async Event Failure:**
   - In `handleExecuteWire`, catch the async network rejection.
   - Forward the caught error to `showBoundary(err)`.
3. **ErrorBoundary Activation:**
   - When the async wire transfer rejects, the parent `<CustomErrorBoundary>` must activate and render the Wire Failure Fallback UI.
   - The user must be able to click "Dismiss / Retry" to reset the boundary and return to the form.
