import React, { useState, useEffect, Children, isValidElement } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 3.3: THE CHILDREN API INTERNALS & RENDER PROPS
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Children.toArray Normalization:
 *    `Children.toArray` flattens nested arrays, strips out `null`, `undefined`,
 *    and boolean literals, and assigns deterministic, stable keys.
 * 2. isValidElement Type Guard:
 *    Ensures that only valid React elements are inspected for `.props` and
 *    counted towards valid step counts.
 * 3. Dynamic Boundary Clamping:
 *    When conditional children change dynamically, clamp `activeIndex` so it
 *    never exceeds `validSteps.length - 1`.
 * 4. Render Prop Delegation:
 *    Expose a `renderFooter` or function-as-children contract so consumers can
 *    render custom headers, footers, or navigation drawers.
 * ---------------------------------------------------------------------------
 */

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
  children: React.ReactNode;
  renderControls?: (props: StepperRenderProps) => React.ReactNode;
}

export function Stepper({ initialStep = 0, children, renderControls }: StepperProps) {
  const [activeIndex, setActiveIndex] = useState(initialStep);

  // 1. Sanitize children using Children.toArray & isValidElement
  const validSteps = Children.toArray(children).filter(
    (child): child is React.ReactElement<StepProps> => isValidElement(child)
  );

  const totalSteps = validSteps.length;

  // 2. Clamp activeIndex if total steps decrease dynamically
  useEffect(() => {
    if (totalSteps > 0 && activeIndex >= totalSteps) {
      setActiveIndex(totalSteps - 1);
    }
  }, [totalSteps, activeIndex]);

  const next = () => setActiveIndex((curr) => Math.min(curr + 1, totalSteps - 1));
  const prev = () => setActiveIndex((curr) => Math.max(curr - 1, 0));
  const goTo = (idx: number) => setActiveIndex(idx);

  const isFirst = activeIndex === 0;
  const isLast = activeIndex === totalSteps - 1;

  const controlProps: StepperRenderProps = {
    activeIndex,
    totalSteps,
    isFirst,
    isLast,
    next,
    prev,
    goTo,
  };

  const currentChild = validSteps[activeIndex] || null;

  return (
    <div className="stepper-wrapper" style={{ border: '1px solid #cbd5e1', borderRadius: 10, padding: '1.25rem' }}>
      {/* Step Header */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', flexWrap: 'wrap' }}>
        {validSteps.map((child, index) => {
          const title = child.props.title || `Step ${index + 1}`;
          const isCurrent = activeIndex === index;

          return (
            <button
              key={child.key ?? index}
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
        {currentChild}
      </div>

      {/* Render Prop Controls or Default Controls */}
      {renderControls ? (
        renderControls(controlProps)
      ) : (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
          <button
            onClick={prev}
            disabled={isFirst}
            style={{ padding: '0.4rem 0.9rem', borderRadius: 6, border: '1px solid #cbd5e1', cursor: isFirst ? 'not-allowed' : 'pointer', opacity: isFirst ? 0.5 : 1 }}
          >
            ← Previous
          </button>

          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Step {activeIndex + 1} of {totalSteps}
          </span>

          <button
            onClick={next}
            disabled={isLast}
            style={{ padding: '0.4rem 0.9rem', borderRadius: 6, background: '#0284c7', color: '#ffffff', border: 'none', cursor: isLast ? 'not-allowed' : 'pointer', opacity: isLast ? 0.5 : 1 }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo verifying all criteria)
// ============================================================================

export function Solution() {
  const [includeTaxStep, setIncludeTaxStep] = useState(false);

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🛒 Enterprise Checkout Stepper (Children API Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Safe children normalization using <code>Children.toArray</code> and Render Prop customization.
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

      <Stepper
        renderControls={({ activeIndex, totalSteps, isFirst, isLast, next, prev }) => (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
            <button
              onClick={prev}
              disabled={isFirst}
              style={{ padding: '0.4rem 0.9rem', borderRadius: 6, border: '1px solid #cbd5e1', cursor: isFirst ? 'not-allowed' : 'pointer', opacity: isFirst ? 0.5 : 1 }}
            >
              ← Back
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0369a1' }}>
                Progress: {Math.round(((activeIndex + 1) / totalSteps) * 100)}%
              </span>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                ({activeIndex + 1}/{totalSteps} steps completed)
              </span>
            </div>

            <button
              onClick={next}
              disabled={isLast}
              style={{
                padding: '0.4rem 0.9rem',
                borderRadius: 6,
                background: isLast ? '#10b981' : '#0284c7',
                color: '#ffffff',
                border: 'none',
                fontWeight: 600,
                cursor: isLast ? 'default' : 'pointer',
              }}
            >
              {isLast ? 'Complete Order ✓' : 'Continue →'}
            </button>
          </div>
        )}
      >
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

        {/* Conditional Step safely handled */}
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

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li><code>Children.toArray</code> strips empty nodes and booleans, calculating the exact step count (3 vs 4).</li>
          <li><code>isValidElement</code> safely guards before accessing <code>child.props</code>.</li>
          <li>Render Prop pattern delegates custom progress metrics and buttons to the consumer.</li>
        </ul>
      </div>
    </div>
  );
}
