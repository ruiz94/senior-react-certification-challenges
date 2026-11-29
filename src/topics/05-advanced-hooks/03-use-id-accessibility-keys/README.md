# Challenge 5.3: useId Hydration Stability & Accessibility vs List Keys

## Scenario
You are auditing an enterprise security access form with dynamic emergency incident contacts.
The previous developer introduced multiple anti-patterns:
1. **Calling `useId()` inside a loop:** The developer attempted to call `useId()` inside `contacts.map(...)` to generate React `key` props, violating the Rules of Hooks.
2. **List Key Anti-Pattern:** `useId` generates tree-positional IDs (e.g. `:r1:`), which break React reconciliation when list items are reordered or deleted. List keys must always be stable domain entity IDs (`contact.id`).
3. **Global Counter SSR Mismatch:** Generating field IDs using an incremental global counter (`let counter = 0; counter++`) causes hydration errors in SSR frameworks (Next.js/Remix) because server and client rendering passes diverge.
4. **Missing WAI-ARIA Form Pairing:** Input hints and error messages are not linked to the input via `aria-describedby`.

## Objectives & Acceptance Criteria
1. **Deterministic useId:** Call `useId()` once at the top of the component and derive sub-element IDs:
   `${baseId}-email`, `${baseId}-email-hint`.
2. **Accessible Pairing:** Pair `<label htmlFor={emailInputId}>` and `<input aria-describedby={emailHintId}>`.
3. **Stable Domain List Keys:** Ensure the contacts list uses `contact.id` as the React `key`.
4. **Verification:**
   - Adding and removing emergency contacts works cleanly without React warnings.

## Files
- `Problem.tsx`: The broken implementation. Edit this file.
- `Solution.tsx`: Reference implementation with deterministic `useId` and accessible ARIA attributes.
