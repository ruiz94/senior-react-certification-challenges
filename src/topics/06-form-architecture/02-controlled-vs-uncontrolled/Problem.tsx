import React, { useState, useRef, useEffect } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 6.2: CONTROLLED KEYSTROKE WATERFALL VS UNCONTROLLED REFS
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are working on an enterprise B2B Invoice & Tax Entry Console.
 * Users are complaining that typing into the form feels extremely laggy and sluggish.
 * 
 * Open the live preview:
 * 1. Type a paragraph into the "Detailed Audit Memo" textarea or type into "VAT Tax ID".
 * 2. Look at the **"Form Re-renders"** and **"Expensive Tax Validator Renders"** badges:
 *    - On EVERY SINGLE KEYSTROKE, the entire component tree re-renders synchronously!
 *    - The Expensive Tax Validator runs heavy compliance validation on every letter typed!
 * 
 * Why?
 * The developer implemented a strict **Controlled Component** pattern:
 * Each field is bound to React state:
 * `value={memo} onChange={(e) => setMemo(e.target.value)}`
 * Every character typed triggers a top-level state update, forcing all sibling inputs
 * and compliance widgets to re-render.
 * 
 * 🎯 YOUR MISSION:
 * Refactor this form to the high-performance **Uncontrolled Ref Architecture**
 * (the architectural philosophy powering React Hook Form):
 * 
 * 1. Remove Controlled State from the inputs:
 *    - Replace `value={...}` with `defaultValue={...}`.
 *    - Remove the keystroke `onChange` state setters from the text inputs!
 * 
 * 2. Gather values on Submission:
 *    - Use native `new FormData(e.currentTarget)` or `useRef` on form submit.
 * 
 * 3. Verify:
 *    - Typing into the fields is instant and silky smooth at 60 FPS.
 *    - The **Expensive Tax Validator Render Count stays at 1** while typing!
 *    - Clicking "Generate Verified Invoice" still accurately reads all input values!
 * ---------------------------------------------------------------------------
 */

// Expensive child component simulating heavy tax & ledger validation
const ExpensiveTaxValidator = React.memo(function ExpensiveTaxValidator() {
  const rendersRef = useRef(0);
  useEffect(() => {
    rendersRef.current++;
    return () => {
      rendersRef.current = 0;
    }
  }, [])

  // Artificial synchronous work simulating VAT & compliance checks (20ms)
  const start = performance.now();
  while (performance.now() - start < 18) {
    // block main thread slightly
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
          Renders: {rendersRef.current} {isWasted ? '(⚠️ Wasted Re-render on Keystroke!)' : '(Optimal)'}
        </span>
      </div>
      <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
        Performs real-time cryptographic validation against EU VAT VIES and IRS ledger rules.
      </p>
    </div>
  );
});

export function Problem() {
  // 🔴 ANTI-PATTERN: Controlled state for every single keystroke in high-frequency forms
  // const [companyName, setCompanyName] = useState('Acme Global Corp');
  // const [taxId, setTaxId] = useState('EU-98234-X');
  // const [poNumber, setPoNumber] = useState('PO-2026-881');
  // const [memo, setMemo] = useState('Quarterly cloud infrastructure allocation.');

  const [submittedData, setSubmittedData] = useState<{
    company: string;
    taxId: string;
    poNumber: string;
    memo: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const companyName = form.get('companyName') as string;
    const taxId = form.get('taxId') as string;
    const poNumber = form.get('poNumber') as string;
    const memo = form.get('memo') as string;

    setSubmittedData({
      company: companyName,
      taxId: taxId,
      poNumber: poNumber,
      memo: memo,
    });
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📑 Invoice Data Entry (Controlled Waterfall)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Type rapidly in the inputs below. Notice how the compliance validator re-renders on every keystroke.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #cbd5e1' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Company Name
              </label>
              {/* 🔴 Controlled input */}
              <input
                name='companyName'
                defaultValue={'Acme Global Corp'}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                VAT / Tax ID
              </label>
              {/* 🔴 Controlled input */}
              <input
                name='taxId'
                defaultValue={'EU-98234-X'}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Purchase Order (PO) Number
            </label>
            {/* 🔴 Controlled input */}
            <input
              name='poNumber'
              defaultValue={'PO-2026-881'}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Detailed Audit Memo (Type here to see the lag!)
            </label>
            {/* 🔴 Controlled textarea */}
            <textarea
              rows={3}
              name='memo'
              defaultValue={'Quarterly cloud infrastructure allocation.'}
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

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Are controlled inputs refactored to uncontrolled (<code>defaultValue</code> + form extraction)?
          </li>
          <li>
            Does typing in the textarea leave the <strong>Expensive Tax Validator at Render Count: 1</strong>?
          </li>
          <li>
            Does submitting the form read all field values accurately?
          </li>
        </ul>
      </div>
    </div>
  );
}
