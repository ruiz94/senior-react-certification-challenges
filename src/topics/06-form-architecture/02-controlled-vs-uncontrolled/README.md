# Challenge 6.2: Controlled Keystroke Waterfall vs Uncontrolled Refs

## Scenario
You are debugging an enterprise invoice console.
Typing into the form is severely lagging and dropping keystrokes.

### Why this happens
The form is implemented using a strict **controlled component** pattern:
`value={memo} onChange={e => setMemo(e.target.value)}`
Every keypress forces a synchronous top-level state update, causing the entire form and its expensive compliance validation tree (`<ExpensiveTaxValidator />`) to re-render synchronously.

## Objectives & Acceptance Criteria
1. **Uncontrolled Architecture:** Replace controlled `value` and `onChange` bindings with `defaultValue` and `name` attributes.
2. **Zero Typing Re-renders:** Ensure typing into inputs triggers zero re-renders of the form or the `<ExpensiveTaxValidator />` (Render count stays at 1).
3. **Form Extraction:** Extract form values on submission using native `new FormData(e.currentTarget)` (or refs).

## Files
- `Problem.tsx`: The controlled form with typing lag. Edit this file.
- `Solution.tsx`: Reference uncontrolled implementation.
