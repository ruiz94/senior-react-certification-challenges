# Challenge 4.1: The Dual-Context Decoupling Pattern

## Scenario
You are refactoring an enterprise Agile Sprint Board (`<SprintBoard>`).
Currently, `state` and `dispatch` from `useReducer` are bundled together into a single Context:
```tsx
<SprintContext.Provider value={{ state, dispatch }}>
```
Because a new object `{ state, dispatch }` is created whenever `state` changes, **every component that consumes this context re-renders**.
The `<SprintToolbar />` only needs `dispatch` to add items or clear completed tasks, yet its render counter increments every time any task in the board changes state!

## Objectives & Acceptance Criteria
1. **Split the Contexts:** Create two separate contexts:
   - `SprintStateContext = createContext<SprintState | null>(null);`
   - `SprintDispatchContext = createContext<Dispatch<SprintAction> | null>(null);`
2. **Custom Invariant Hooks:**
   - `useSprintState()`: Throws if accessed outside `SprintProvider`.
   - `useSprintDispatch()`: Throws if accessed outside `SprintProvider`.
3. **Decouple Provider Nesting:** In `<SprintProvider>`, nest `SprintStateContext.Provider` and `SprintDispatchContext.Provider`.
4. **Subscribe Accurately:**
   - Update `<SprintToolbar />` to consume only `useSprintDispatch()`.
   - Leave state consumers (`<SprintStats />` and `<TaskList />`) consuming `useSprintState()`.
5. **Verify Zero Wasted Re-renders:**
   - Toggling tasks or advancing statuses leaves `<SprintToolbar />` at **Render Count: 1**.

## Files
- `Problem.tsx`: The single-context implementation. Edit this file to solve the challenge.
- `Solution.tsx`: Reference dual-context implementation.
