# Challenge 5.2: useLayoutEffect Timing & The Visual Flicker Trap

## Scenario
You are implementing an anchor-positioned Floating Tooltip / Popover.
The current code measures the anchor button's dimensions inside `useEffect`.

This causes a visible **layout flash / frame jump**:
1. Initial render mounts the tooltip at default coordinates `(top: 0, left: 0)`.
2. The browser paints pixels to the screen, displaying the tooltip briefly in the top-left corner.
3. `useEffect` runs asynchronously after paint, measures `getBoundingClientRect()`, and calls `setCoords(...)`.
4. React re-renders and the browser paints a second time, jumping the tooltip into place.

## Objectives & Acceptance Criteria
1. **Synchronous Execution Timing:** Replace `useEffect` with `useLayoutEffect` so DOM measurement and coordinate updates happen synchronously *before* browser paint.
2. **Isomorphic SSR Strategy:** Ensure the hook falls back to `useEffect` when rendered on a server (`typeof window !== 'undefined'`) to prevent Next.js / Remix SSR warnings.
3. **Verification:**
   - The popover appears directly in its calculated position with zero visual flicker.

## Files
- `Problem.tsx`: The broken implementation using `useEffect`. Edit this file.
- `Solution.tsx`: Reference implementation using `useLayoutEffect` / isomorphic hook.
