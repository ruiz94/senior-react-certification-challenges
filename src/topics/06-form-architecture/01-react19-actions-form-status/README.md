# Challenge 6.1: React 19 Actions & The useFormStatus Context Trap

## Scenario
You are modernizing a user profile form to use React 19 Actions.
Currently, the submit button never disables during form submission, and the "Saving..." text never displays.

### Why this happens
`useFormStatus` is a Context-dependent hook provided by `react-dom`.
It reads status information strictly from an **ancestor `<form>`** in the React tree.
When called inside the same component that declares `<form action={...}>`, there is no `<form>` provider above it, so `pending` evaluates to `false` at all times.

## Objectives & Acceptance Criteria
1. **Context Hierarchy Fix:** Extract the submit button into a separate child component `<SubmitButton />` rendered *inside* the `<form>` element.
2. **Pending Feedback:** Inside `<SubmitButton />`, use `useFormStatus()` to read `pending` and disable the button while displaying `"⏳ Saving profile..."`.
3. **Action State:** Ensure `useActionState` manages form state transitions cleanly.
4. **Verification:**
   - Submitting the form disables the button during the 1-second simulated network delay.
   - Profile update feedback is displayed upon completion.

## Files
- `Problem.tsx`: The broken form with `useFormStatus` placed incorrectly. Edit this file.
- `Solution.tsx`: Reference implementation with separate `<SubmitButton />`.
