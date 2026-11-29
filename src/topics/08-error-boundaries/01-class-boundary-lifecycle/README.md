# Challenge 8.1: Class-Based Error Boundary & Purity/Logging Lifecycle

## 🎯 Goal
Implement a robust, production-grade class-based Error Boundary that strictly respects React's render/commit phase lifecycle separation: pure state derivation in `static getDerivedStateFromError` and side-effect logging in `componentDidCatch`.

---

## 🔴 The Problem & Exam Trap

### 1. The Render Phase Purity Trap
In class-based Error Boundaries:
- `static getDerivedStateFromError(error)` is called during the **render phase**.
- **Rule:** It must be **100% pure and free of side effects**! It should only return the new state object (e.g. `{ hasError: true, error }`) so React can schedule the fallback UI.
- Calling external logging services, triggering network requests, or mutating global variables inside `getDerivedStateFromError` violates the Rules of React and causes duplicated or erratic side effects in Concurrent Mode and Strict Mode.

### 2. The Commit Phase Logging Strategy
- `componentDidCatch(error, errorInfo)` is called during the **commit phase** after the DOM has been updated.
- **Rule:** This is the *only* valid place in an Error Boundary for side effects: logging errors to Sentry/Datadog, saving diagnostic crash dumps, or capturing `errorInfo.componentStack`.

### 3. Error Recovery & Reset Callback
A production Error Boundary should accept a `fallback` (or `fallbackRender` / `FallbackComponent`) and provide a clean `resetErrorBoundary()` mechanism so users can recover without refreshing the entire browser tab.

---

## 📋 Acceptance Criteria
1. **Pure `static getDerivedStateFromError`:**
   - Synchronously return `{ hasError: true, error }`.
   - Remove all logging and side effects from this method.
2. **Side-Effect Logging in `componentDidCatch`:**
   - Implement `componentDidCatch(error: Error, errorInfo: React.ErrorInfo)`.
   - Call `telemetryService.logError(error, errorInfo.componentStack)` strictly inside `componentDidCatch`.
3. **Reset & Recovery Mechanism:**
   - Expose a `resetErrorBoundary` method on the boundary that sets `{ hasError: false, error: null }` and invokes `this.props.onReset?.()`.
   - Render the fallback UI with an accessible "Retry Analysis" button.
4. **Verify:**
   - Triggering a render crash logs telemetry strictly in the commit phase.
   - Clicking "Retry Analysis" resets the error state and restores the dashboard.
