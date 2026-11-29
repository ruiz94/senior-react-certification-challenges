# Challenge 3.3: The Children API Internals & Render Props

## Scenario
You are developing a dynamic multi-step Checkout Wizard (`<Stepper>`).
A prior implementation made naive assumptions about `props.children`:
- Assumed `props.children` is always a plain array.
- Directly measured `children.length` and accessed `children[currentStep]`.

When optional steps are toggled conditionally (`{includeTaxStep && <Step ... />}`), `false` is inserted into `children`. This leads to:
1. **Inaccurate Step Counts:** `false` values are counted as steps.
2. **Runtime Errors:** Accessing `child.props.title` crashes when encountering a boolean.
3. **Rigid Controls:** Navigation buttons and progress indicators are hardcoded, preventing consumers from rendering customized checkout controls.

## Objectives & Acceptance Criteria
1. **Children API Normalization:** Use `React.Children.toArray(children)` to flatten children and strip empty nodes (`null`, `undefined`, booleans).
2. **Type-Safe Inspection:** Use `React.isValidElement` to ensure only valid React elements are inspected and counted as steps.
3. **Dynamic Boundary Safety:** Ensure that if total steps decrease while on the last step, `activeIndex` automatically clamps to `totalSteps - 1`.
4. **Render Prop Delegation:** Expose a `renderControls` function (or function-as-children) delivering `{ activeIndex, totalSteps, isFirst, isLast, next, prev, goTo }` to allow callers full rendering flexibility.

## Files
- `Problem.tsx`: The broken implementation. Edit this file to solve the challenge.
- `Solution.tsx`: Reference implementation using `Children.toArray` and Render Props.
