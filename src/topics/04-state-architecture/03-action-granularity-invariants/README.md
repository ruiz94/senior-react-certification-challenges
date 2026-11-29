# Challenge 4.3: Action Granularity & Eliminating Impossible States

## Scenario
You are auditing an enterprise Payment Gateway. The original developer modeled the asynchronous flow with multiple independent boolean flags:
```ts
{ isLoading, isSuccess, isError, errorMessage, transactionId }
```
This architecture introduces two major defects:
1. **Impossible States:** When retrying a failed transaction, `isLoading: true` and `isError: true` occur at the same time, displaying conflicting banners.
2. **Action Waterfall:** A single payment attempt triggers 4 micro-actions (`SET_LOADING`, `SET_ERROR`, `SET_SUCCESS`, `SET_STEP`), causing redundant renders and intermediate invalid states.

## Objectives & Acceptance Criteria
1. **Discriminated Union State Machine:** Refactor state to mutually exclusive variants:
   ```ts
   export type PaymentState =
     | { status: 'idle' }
     | { status: 'processing'; step: string }
     | { status: 'success'; transactionId: string }
     | { status: 'error'; message: string };
   ```
2. **Coarse-Grained Domain Actions:** Consolidate micro-actions into meaningful business events (`PAYMENT_STARTED`, `PAYMENT_SUCCEEDED`, `PAYMENT_FAILED`, `RESET`).
3. **Deterministic UI:** Render UI conditionally based on `state.status`. Ensure retrying a failed attempt immediately clears previous errors.

## Files
- `Problem.tsx`: The broken implementation with independent flags. Edit this file.
- `Solution.tsx`: Reference state machine implementation.
