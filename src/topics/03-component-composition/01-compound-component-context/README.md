# Challenge 3.1: Compound Components & The cloneElement Shallow Trap

## Scenario
You are modernizing an enterprise Settings Panel. The `<Tabs>` component was previously implemented using `React.Children.map` and `React.cloneElement` to inject state (`activeTab` and `onSelect`) down to child elements.

While this pattern appeared to work in simple layouts, it broke down when the design team wrapped the **Billing & Plans** tab inside a styled `<div>` to show a "PRO" badge:
- `React.Children.map` only inspects **direct children**.
- `React.cloneElement` shallowly merges props onto the immediate child node (the `<div>`), leaving the inner `<Tabs.Tab>` unattached.
- Passing a custom `onClick` handler to a tab resulted in the handler being swallowed or overwritten.
- When sub-components are used outside the parent, there is no runtime safety check or actionable error message.

## Objectives & Acceptance Criteria
1. **Context API Refactor:** Replace `React.Children.map` and `React.cloneElement` with a `TabsContext` created via `createContext`.
2. **Context Guard / Invariant Hook:** Create a custom hook `useTabsContext()` that returns the context value and throws a descriptive error if called outside a `<Tabs>` provider:
   `"Tabs compound components must be used within a <Tabs> provider"`
3. **Deep Nesting Support:** Ensure that `<Tabs.Tab>` and `<Tabs.Panel>` can be nested at arbitrary depths within the JSX tree (e.g., inside layout containers or badge wrappers) and still function properly.
4. **Event Handler Composition:** Ensure custom `onClick` handlers passed to `<Tabs.Tab>` are safely executed alongside internal tab switching logic.
5. **Accessibility Standards:** Maintain proper WAI-ARIA roles (`role="tablist"`, `role="tab"`, `role="tabpanel"`, and `aria-selected={isActive}`).

## Files
- `Problem.tsx`: The broken implementation using `cloneElement`. Edit this file to solve the challenge.
- `Solution.tsx`: The reference implementation using the Context API compound component pattern.
