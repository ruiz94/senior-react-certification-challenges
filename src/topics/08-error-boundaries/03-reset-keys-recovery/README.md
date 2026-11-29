# Challenge 8.3: Reset Keys & Declarative Boundary Recovery

## 🎯 Goal
Implement declarative boundary recovery using `resetKeys` in a class-based Error Boundary to prevent users from being permanently stuck on error fallback screens when switching between navigation routes or entity IDs.

---

## 🔴 The Problem & Exam Trap

### The Missing Reset Keys Trap (Exam Classic)
Consider this common user journey in single-page applications:
1. A user navigates to `/project/beta`.
2. `beta` has corrupted database metadata, throwing a render error.
3. The `<ErrorBoundary>` catches the error and displays a Fallback UI: *"Project Crashed"*.
4. The user clicks on the navigation menu to visit `/project/gamma` (a completely healthy, valid project).
5. **The Trap:** The error screen remains stuck! React re-renders the Error Boundary with the new child, but because the Error Boundary's state still has `{ hasError: true }`, its `render()` method continues to return the fallback UI!

Unless the Error Boundary inspects its props to detect when dependencies have changed (`resetKeys`), the application is permanently locked in an error state.

---

## 📋 Acceptance Criteria
1. **Implement `resetKeys` in `DeclarativeErrorBoundary`:**
   - In `componentDidUpdate(prevProps: Props)`:
     - Check if `this.state.hasError` is `true`.
     - Compare `prevProps.resetKeys` with `this.props.resetKeys` using shallow equality (`Object.is` or `prev[i] !== next[i]`).
     - If any key changed, call `this.reset()`.
2. **Wire Reset Keys in Component Hierarchy:**
   - Pass `resetKeys={[selectedProjectId]}` to the boundary wrapping `<ProjectWorkspaceViewer>`.
3. **Verify:**
   - Clicking **Project Beta** triggers the error fallback screen.
   - Clicking **Project Gamma** or **Project Alpha** automatically clears the error boundary and displays the healthy project workspace immediately!
