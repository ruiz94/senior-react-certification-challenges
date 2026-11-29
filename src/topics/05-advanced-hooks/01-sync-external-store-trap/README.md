# Challenge 5.1: useSyncExternalStore & The getSnapshot Reference Trap

## Scenario
You are connecting an external WebSocket network telemetry store to React components using `useSyncExternalStore`.
The component immediately throws a React fatal error:
```
The result of getSnapshot should be cached to avoid an infinite loop
Maximum update depth exceeded
```

### Why this happens
1. `useSyncExternalStore` invokes `getSnapshot()` on every render and stores the returned value.
2. In the broken implementation, `getSnapshot` returns an inline object literal:
   `() => ({ isOnline: ..., downlinkSpeedMbps: ..., rttMs: ... })`
3. React performs an `Object.is` comparison between the old snapshot and the new snapshot. Since a newly allocated object literal is never referentially equal to a previous one (`{} !== {}`), React assumes the store changed.
4. React triggers an immediate re-render, repeating the process until the circuit breaker trips.

## Objectives & Acceptance Criteria
1. **Referential Stability:** Ensure `getSnapshot` returns a stable, cached reference. Use `telemetryStore.getSnapshot` directly (which returns an immutable state object that only changes on actual updates).
2. **SSR Support:** Supply `getServerSnapshot` with a deterministic fallback snapshot to guarantee matching client/server hydration markup.
3. **Verification:**
   - Render passes remain at 1 on mount.
   - Clicking "⚡ Simulate Store Ping" updates the UI with exactly 1 render per event.

## Files
- `Problem.tsx`: The broken hook returning an inline object. Edit this file.
- `Solution.tsx`: Reference implementation with cached snapshot and `getServerSnapshot`.
- `store.ts`: The external telemetry store.
