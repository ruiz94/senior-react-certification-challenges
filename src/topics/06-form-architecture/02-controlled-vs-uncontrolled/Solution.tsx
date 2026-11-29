import React, { useState, useRef } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 6.2: UNCONTROLLED REF / FORMDATA ARCHITECTURE
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Zero Keystroke Re-renders:
 *    By switching from controlled React state to uncontrolled inputs with
 *    `defaultValue` and `name` attributes, the browser manages input buffer
 *    state natively in the DOM. Typing triggers 0 React re-renders!
 * 2. Uncontrolled Extraction:
 *    On form submission, values are read in a single pass via `new FormData(e.currentTarget)`.
 * 3. Protected Child Trees:
 *    `<ExpensiveTaxValidator />` never re-renders while typing, preserving smooth 60 FPS.
 * ---------------------------------------------------------------------------
 */

const ExpensiveTaxValidator = React.memo(function ExpensiveTaxValidator() {
  const rendersRef = useRef(0);
  rendersRef.current++;

  // Artificial synchronous work simulating VAT & compliance checks (18ms)
  const start = performance.now();
  while (performance.now() - start < 18) {
    // simulated load
  }

  const isWasted = rendersRef.current > 1;

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: 8,
        padding: '1rem',
        marginTop: '1.25rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
          🛡️ Enterprise VAT & Compliance Engine
        </span>
        <span
          style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            padding: '0.2rem 0.6rem',
            borderRadius: 999,
            background: isWasted ? '#fee2e2' : '#dcfce7',
            color: isWasted ? '#991b1b' : '#166534',
          }}
        >
          Renders: {rendersRef.current} {isWasted ? '(⚠️ Wasted Re-render!)' : '(Optimal: Zero Typing Re-renders!)'}
        </span>
      </div>
      <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
        Performs real-time cryptographic validation against EU VAT VIES and IRS ledger rules.
      </p>
    </div>
  );
});

export function Solution() {
  const [submittedData, setSubmittedData] = useState<{
    company: string;
    taxId: string;
    poNumber: string;
    memo: string;
  } | null>(null);

  // ✅ 1. Read values directly from FormData on submit
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    setSubmittedData({
      company: data.get('companyName') as string,
      taxId: data.get('taxId') as string,
      poNumber: data.get('poNumber') as string,
      memo: data.get('memo') as string,
    });
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📑 Invoice Data Entry (Uncontrolled Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Uncontrolled inputs eliminate keystroke re-renders. Notice the validator stays at <strong>1</strong>.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #cbd5e1' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Company Name
              </label>
              {/* ✅ Uncontrolled input with defaultValue and name */}
              <input
                name="companyName"
                defaultValue="Acme Global Corp"
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                VAT / Tax ID
              </label>
              {/* ✅ Uncontrolled input */}
              <input
                name="taxId"
                defaultValue="EU-98234-X"
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Purchase Order (PO) Number
            </label>
            {/* ✅ Uncontrolled input */}
            <input
              name="poNumber"
              defaultValue="PO-2026-881"
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Detailed Audit Memo
            </label>
            {/* ✅ Uncontrolled textarea */}
            <textarea
              name="memo"
              rows={3}
              defaultValue="Quarterly cloud infrastructure allocation."
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
            />
          </div>

          <button
            type="submit"
            style={{
              background: '#0284c7',
              color: '#ffffff',
              border: 'none',
              borderRadius: 6,
              padding: '0.55rem 1.1rem',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
          >
            Generate Verified Invoice
          </button>
        </form>

        {/* Expensive child component */}
        <ExpensiveTaxValidator />

        {/* Submitted Data Preview */}
        {submittedData && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#dcfce7', borderRadius: 6, fontSize: '0.85rem', color: '#166534' }}>
            ✅ <strong>Invoice Generated:</strong> {submittedData.company} ({submittedData.taxId}) — PO: {submittedData.poNumber}
          </div>
        )}
      </div>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>Inputs use native <code>defaultValue</code> and <code>name</code> attributes.</li>
          <li>Keystroke-driven re-renders eliminated entirely.</li>
          <li>Values extracted safely via <code>FormData</code> on submission.</li>
        </ul>
      </div>
    </div>
  );
}
