# Challenge 3.5: Senior Tabs Mastery Lab (From Scratch)

> **Goal:** Build a production-grade, highly resilient `<Tabs>` component system from scratch that unites the core pillars of Senior React: **Children API**, **Compound Components**, **Suspense with Concurrent Transitions**, **Deferred Values**, **Optimistic Updates**, and **Error Boundaries**.

---

## 🎯 The Scenario

You are the Principal Architect tasked with redesigning the central **Enterprise Project Workspace**. 

The consumer application must use this declarative JSX structure:
```tsx
<ErrorBoundary fallback={(error, reset) => <CustomErrorUI error={error} onReset={reset} />}>
  <Suspense fallback={<TabsSkeleton />}>
    <Tabs defaultTab={0}>
      <Tab name="Overview & Optimistic">
        <ProjectSettingsTab />
      </Tab>
      <Tab name="Team & Deferred Filter">
        <TeamDirectoryTab />
      </Tab>
      <Tab name="Analytics (Async Suspense)">
        <AnalyticsResourceTab />
      </Tab>
      <Tab name="Faulty Tab">
        <CrashTriggerTab />
      </Tab>
    </Tabs>
  </Suspense>
</ErrorBoundary>
```

---

## 📋 Detailed Requirements & Acceptance Criteria

### 1. Two-Pass Children API Architecture (`Tabs` & `Tab`)
- [ ] **First Pass (`role="tablist"`):** Iterate over `props.children` with `React.Children.map`.
  - Validate each node with `React.isValidElement`.
  - Extract `child.props.name` to render navigation buttons.
  - Apply accessible ARIA attributes (`role="tab"`, `aria-selected`, `aria-controls`, `id`).
- [ ] **Second Pass (`role="tabpanel"`):** Render the active tab content.
  - Use `React.cloneElement` to inject `{ isActive, index }` or expose state via `createContext`.
  - Ensure `<Tab>` only renders its `children` when active.
  - `<Tab>` must accept any type of children (strings, numbers, HTML, complex components).

---

### 2. Suspense & `useTransition` (No "Flash of Fallback")
- [ ] Wrap tab switching in `startTransition(() => setActiveTab(nextIndex))`.
- [ ] Tab 3 (`AnalyticsResourceTab`) uses React 19's `use(promise)` and takes ~1.5s to resolve.
- [ ] When switching to Tab 3, the entire `<Tabs>` shell **must not disappear**. The previous tab remains visible and interactive until Tab 3 finishes loading.
- [ ] Provide visual feedback while `isPending` is true (e.g. subtle loading indicator on the tab button or dimming the active content).

---

### 3. `useDeferredValue` (High-Frequency Search)
- [ ] Tab 2 (`TeamDirectoryTab`) contains a search input filtering a large list of 2,000 members.
- [ ] Urgent input state (`searchQuery`) updates immediately on every keystroke.
- [ ] The filtered list uses `const deferredQuery = useDeferredValue(searchQuery)`.
- [ ] Apply a visual stale indicator (e.g. `opacity: deferredQuery !== searchQuery ? 0.6 : 1`) while the deferred list catches up.

---

### 4. `useOptimistic` (Instant Feedback Mutation)
- [ ] Tab 1 (`ProjectSettingsTab`) allows the user to rename the project or add a quick task.
- [ ] Calling the async action takes ~1000ms.
- [ ] Use `useOptimistic` to reflect the change **instantly** in the UI with a subtle `(saving...)` badge until the server mutation resolves.

---

### 5. `ErrorBoundary` (Resilient Failure Isolation)
- [ ] Wrap `<Tabs>` (or the tab panels) in an `ErrorBoundary`.
- [ ] Tab 4 (`CrashTriggerTab`) has a button that throws an intentional JavaScript error during render.
- [ ] When triggered, the `ErrorBoundary` catches the error, displays a graceful error fallback card, and provides a **"Retry / Reset"** button that recovers the view without refreshing the browser.

---

## 📁 File to Edit
- **Target File:** [`src/topics/03-component-composition/05-senior-tabs-mastery/Problem.tsx`](./Problem.tsx)

*Implement the components and the demo in `Problem.tsx`. When you're ready, let me know and I will review your implementation!*
