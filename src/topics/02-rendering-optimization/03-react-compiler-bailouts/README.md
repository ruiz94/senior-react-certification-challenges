# React Compiler Bailouts – Challenge 2.3

## Scenario
You are given a `ShoppingCart` component that **fails** to compile with the React Compiler because it violates several of the *Rules of React*:
- Reads a mutable global variable during render.
- Mutates a global variable inside the component.
- Performs side‑effects (e.g., `console.log`) directly in the render body.
- Reads a mutable `ref` for UI logic during render.
- Directly mutates the state array with `push`.

These patterns cause the compiler to **bail out** and emit warnings like:
```
[react-compiler] Bailout: component reads mutable ref …
```
Your task is to refactor the component so that it is **pure** and can be memoized by the compiler.

## Acceptance Criteria
1. The component renders **once** initially and only re‑renders when the cart state changes.
2. No compiler bail‑out warnings appear during a `yarn build`.
3. The UI displays:
   - A list of cart items.
   - A total price calculated correctly.
   - A button that adds a new random item.
4. The component includes a compiler directive comment (`// @compiler memo`).
5. All side‑effects (e.g., logging) are moved to `useEffect`.
6. State updates are immutable (using functional updates or spreading).

## Tip
The React Compiler can automatically memoize components that are **pure**. By placing `// @compiler memo` at the top of the file (or above the component), you tell the compiler that the component is safe to memoize. Ensure the component does **not** read or write mutable values during render – use `useMemo` for derived calculations and `useEffect` for logging.

## Files
- `Problem.tsx` – the broken implementation (provided).
- `Solution.tsx` – the corrected implementation with compiler directives.
- `data.ts` – shared cart data (already present).

## How to Test
```bash
# Install dependencies (if not already installed)
yarn install
# Run the development server
yarn dev
# Open the app and navigate to the React Compiler Bailouts challenge page.
# Verify the render‑count badge stays at 1 and the total updates correctly.
# Build for production to ensure no bail‑out warnings:
yarn build
```

Enjoy fixing the bail‑outs and seeing the compiler optimise your component!
