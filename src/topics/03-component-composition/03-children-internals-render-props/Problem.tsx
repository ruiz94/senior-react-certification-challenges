import React, { useState } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 3.3: THE CHILDREN API INTERNALS & RENDER PROPS
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are building a multi-step Checkout Stepper `<Stepper>`.
 * The previous developer treated `props.children` as a standard JavaScript array:
 * `const totalSteps = children.length;`
 * `const currentContent = children[currentStep];`
 * 
 * Try interacting with the live preview:
 * 
 * 1. Toggle the checkbox "🏢 Requires Corporate Tax Review (Optional Step)":
 *    - When unchecked, `{hasTaxStep && <Step ...>}` evaluates to `false` in the JSX tree!
 *    - Notice that "Total Steps" still reports 4 (or wrong count) because `false`
 *      is counted as an array item!
 *    - Click "Next Step" to reach that step: The component crashes or renders empty
 *      content because `child.props` is read from a boolean `false`!
 * 
 * 2. Inflexible Controls / Render Delegation:
 *    The bottom "Next" and "Previous" action buttons are completely hardcoded inside
 *    `<Stepper>`. The marketing team wants to display custom navigation controls
 *    and a custom completion status bar using a Render Prop pattern:
 *    `children={({ activeIndex, totalSteps, next, prev, isFirst, isLast }) => ...}`
 * 
 * 🎯 YOUR MISSION:
 * 1. Safely normalize children using `React.Children.toArray(children)`:
 *    - `Children.toArray` flattens nested arrays, strips out `null`, `undefined`,
 *      and boolean values (`false`/`true`), and calculates deterministic keys.
 *    - Filter remaining elements using `React.isValidElement(child)` so only valid
 *      React elements are counted as steps.
 * 
 * 2. Support Render Props (Function as Children / Control Delegation):
 *    - If `children` (or a dedicated render prop) is a function, invoke it with:
 *      `{ activeIndex, totalSteps, isFirst, isLast, next, prev, goTo }`.
 *    - Allow the caller full flexibility to render custom buttons, progress meters, etc.
 * 
 * 3. Verify:
 *    - Toggling optional steps dynamically updates the step count accurately (e.g. 3 vs 4).
 *    - Navigating through all steps works without crashes or empty blank screens.
 *    - The custom Render Prop footer displays the active step index and controls.
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 🔴 BROKEN STEPPER IMPLEMENTATION (Opaque children misuse)
// ============================================================================

export interface StepProps {
  title: string;
  children: React.ReactNode;
}

export function Step({ children }: StepProps) {
  return <div className="step-content">{children}</div>;
}

export interface StepperRenderProps {
  activeIndex: number;
  totalSteps: number;
  isFirst: boolean;
  isLast: boolean;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
}

interface StepperProps {
  initialStep?: number;
  children: React.ReactNode | ((props: StepperRenderProps) => React.ReactNode);
  renderControls?: (props: StepperRenderProps) => React.ReactNode;
}

export function Stepper({ initialStep = 0, children, renderControls }: StepperProps) {
  const [activeIndex, setActiveIndex] = useState(initialStep);

  // 🔴 BUG #1: Naive array casting & assumptions!
  // In React, `children` can be a single object, undefined, an array with booleans, etc.
  // Casting `(children as any[])` leaves `false` when a condition `{hasStep && <Step />}` is false!
  const rawChildren = Array.isArray(children) ? React.Children.toArray(children) : [children];

  // 🔴 BUG #2: Wrong count because `false` / `null` is counted!
  const totalSteps = rawChildren.length;

  const next = () => setActiveIndex((curr) => Math.min(curr + 1, totalSteps - 1));
  const prev = () => setActiveIndex((curr) => Math.max(curr - 1, 0));
  const goTo = (idx: number) => setActiveIndex(idx);

  // 🔴 BUG #3: Attempting to render child without validating if it is a valid element
  const currentChild = rawChildren[activeIndex];

  return (
    <div className="stepper-wrapper" style={{ border: '1px solid #cbd5e1', borderRadius: 10, padding: '1.25rem' }}>
      {/* Step Header */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
        {rawChildren.map((child, index) => {
          // 🔴 BUG: When child is `false`, reading `child.props` crashes or returns undefined!
          if (!React.isValidElement(child)) return null;
          const title = (child as any)?.props?.title || `Step ${index + 1}`;
          const isCurrent = activeIndex === index;

          return (
            <button
              key={index}
              onClick={() => goTo(index)}
              style={{
                background: isCurrent ? '#0284c7' : '#f1f5f9',
                color: isCurrent ? '#ffffff' : '#475569',
                border: 'none',
                padding: '0.4rem 0.8rem',
                borderRadius: 6,
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {title}
            </button>
          );
        })}
      </div>

      {/* Render Active Step Body */}
      <div style={{ minHeight: 120, padding: '0.5rem 0' }}>
        {/* If currentChild is boolean false, this renders nothing or causes errors */}
        {React.isValidElement(currentChild) && currentChild}
      </div>
      {renderControls({ activeIndex, totalSteps, isFirst: activeIndex === 0, isLast: activeIndex === totalSteps - 1, next, prev, goTo })}
    </div>
  );
}

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo to test the bugs)
// ============================================================================

export function Problem() {
  const [includeTaxStep, setIncludeTaxStep] = useState(false);

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🛒 Enterprise Checkout Stepper (Broken Children API)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Test conditional steps below. Notice how unselected optional steps leave boolean artifacts.
        </p>
      </div>

      <div style={{ marginBottom: '1rem', background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: 8, border: '1px solid #e2e8f0' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.88rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={includeTaxStep}
            onChange={(e) => setIncludeTaxStep(e.target.checked)}
          />
          🏢 Requires Corporate Tax Review (Optional Step)
        </label>
      </div>

      <Stepper renderControls={({ activeIndex, totalSteps, isFirst, isLast, next, prev, goTo }: StepperRenderProps) => {
        return (<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
          <button
            onClick={prev}
            disabled={activeIndex === 0}
            style={{ padding: '0.4rem 0.9rem', borderRadius: 6, border: '1px solid #cbd5e1', cursor: activeIndex === 0 ? 'not-allowed' : 'pointer', opacity: activeIndex === 0 ? 0.5 : 1 }}
          >
            ← Previous
          </button>

          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Step {activeIndex + 1} of {totalSteps}
          </span>

          <button
            onClick={next}
            disabled={activeIndex === totalSteps - 1}
            style={{ padding: '0.4rem 0.9rem', borderRadius: 6, background: '#0284c7', color: '#ffffff', border: 'none', cursor: activeIndex === totalSteps - 1 ? 'not-allowed' : 'pointer', opacity: activeIndex === totalSteps - 1 ? 0.5 : 1 }}
          >
            Next →
          </button>
        </div>);
      }}>
        <Step title="1. Account Setup">
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Account Details</h4>
          <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem' }}>
            Provide company name and admin contact email.
          </p>
        </Step>

        <Step title="2. Billing Address">
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Billing Information</h4>
          <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem' }}>
            Primary billing address and VAT registration code.
          </p>
        </Step>

        {/* 🔴 CONDITIONAL STEP: Evaluates to `false` when unchecked! */}
        {includeTaxStep && (
          <Step title="3. Corporate Tax Compliance">
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Tax Compliance</h4>
            <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem' }}>
              Upload W-8BEN or IRS EIN documentation for automated tax exemption.
            </p>
          </Step>
        )}

        <Step title="4. Order Review">
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Final Review</h4>
          <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem' }}>
            Verify license tiers and submit the subscription order.
          </p>
        </Step>
      </Stepper>

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            When "Corporate Tax Review" is unchecked, does total steps accurately show <strong>3</strong> (not 4)?
          </li>
          <li>
            Are boolean/null children stripped using <code>React.Children.toArray</code> and <code>React.isValidElement</code>?
          </li>
          <li>
            Does the stepper support custom Render Prop control delegation?
          </li>
        </ul>
      </div>
    </div>
  );
}
