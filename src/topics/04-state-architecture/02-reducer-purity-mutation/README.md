# Challenge 4.2: Reducer Purity & The In-Place Mutation Trap

## Scenario
You are debugging an enterprise e-commerce cart ledger. Several critical defects have been logged:
1. **The UI Freeze on Quantity Change:** Clicking `+` or `-` does not update the quantity displayed in the UI because the reducer mutated `item.quantity` in place and returned the existing `state` reference. React's `Object.is(prevState, nextState)` check saw matching references and skipped re-rendering.
2. **The UI Freeze on Removal:** Clicking `Remove` spliced the array in place and returned `state`, silently failing to trigger a re-render.
3. **Impure Reducer Logic:** `localStorage.setItem` and `Math.random` were invoked inside `case 'APPLY_DISCOUNT'`, violating the mathematical purity rule of Reducers.

## Objectives & Acceptance Criteria
1. **Immutable Updates:** Return fresh object and array references using `.map()`, `.filter()`, and object spreading.
2. **Pure Mathematical Transformation:** Remove all side effects (`localStorage`) and non-deterministic logic (`Math.random`) from `cartReducer`. Pass deterministic payloads in the action object.
3. **Lexical Scoping:** Wrap all switch cases in `{ ... }` blocks to prevent variable hoisting collisions.
4. **Verification:**
   - Clicking `+` and `-` immediately increments/decrements quantity and recalculates totals.
   - Clicking `Remove` instantly removes the item from the DOM.

## Files
- `Problem.tsx`: The broken reducer with in-place mutations. Edit this file.
- `Solution.tsx`: Pure, immutable reference implementation.
