import React, { useState } from 'react';
import { z } from 'zod';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 6.3: SCHEMA VALIDATION WITH ZOD & SAFE PARSING
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are implementing a KYC (Know Your Customer) compliance onboarding form.
 * The developer tried to integrate Zod for validation, but introduced three critical bugs:
 * 
 * 1. Throwing Runtime Crashes with `.parse()`:
 *    Type an invalid email (e.g. "invalid-email") and click "Verify & Onboard".
 *    THE APPLICATION CRASHES!
 *    Why? The developer called `KycSchema.parse(...)`.
 *    In Zod, `.parse()` THROWS a `ZodError` exception on invalid data!
 *    In React applications, unhandled exceptions trigger Error Boundaries or crash the UI.
 *    You must use `KycSchema.safeParse(...)` instead!
 * 
 * 2. The Zod In-Place Mutation Trap (Exam Classic):
 *    Look at `KycSchema` definition:
 *    The developer defined `taxNumber: z.string()` and on the next line attempted:
 *    `// KycSchema.shape.taxNumber.optional();`
 *    Zod schemas are IMMUTABLE! Calling `.optional()`, `.min()`, etc., returns a
 *    BRAND-NEW schema instance. It NEVER mutates the existing schema in place!
 * 
 * 3. Missing Field-Level Error Feedback:
 *    When validation fails, users should see specific error messages under the
 *    exact input field that failed (using `result.error.flatten().fieldErrors`).
 * 
 * 🎯 YOUR MISSION:
 * 1. Fix Schema Definition & Type Inference:
 *    - Define `KycSchema` with chained validation rules:
 *      - `companyName`: string, min 3 characters ('Company name must be at least 3 characters').
 *      - `email`: valid email string ('Invalid corporate email address').
 *      - `taxNumber`: string, regex for alphanumeric EU/US format: `/^[A-Z0-9-]+$/` ('Invalid tax ID format').
 *      - `employeeCount`: number, min 1 ('Must have at least 1 employee').
 *    - Export inferred TypeScript type: `export type KycForm = z.infer<typeof KycSchema>;`
 * 
 * 2. Use `safeParse()`:
 *    - In `handleSubmit`, replace `.parse()` with `KycSchema.safeParse(...)`.
 *    - If `!result.success`, extract `result.error.flatten().fieldErrors` and store in state.
 *    - If `result.success`, clear errors and display `result.data`.
 * 
 * 3. Verify:
 *    - Submitting invalid inputs displays clean, targeted field errors without crashing.
 *    - Submitting valid inputs renders the validated KYC verification badge.
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 🔴 BROKEN SCHEMA & TYPE DEFINITION
// ============================================================================

// 🔴 BUG #1: Broken schema chaining & mutation assumption
export const KycSchema = z.object({
  companyName: z.string().min(3, 'Company name must be at least 3 characters'),
  email: z.string().email('Invalid corporate email address'),
  taxNumber: z.string().min(4, 'Tax number too short'),
  employeeCount: z.number().min(1, 'Must have at least 1 employee'),
});

// Derive static TypeScript type
export type KycForm = z.infer<typeof KycSchema>;

interface FieldErrors {
  companyName?: string[];
  email?: string[];
  taxNumber?: string[];
  employeeCount?: string[];
}

export function Problem() {
  const [companyName, setCompanyName] = useState('Acme');
  const [email, setEmail] = useState('not-an-email');
  const [taxNumber, setTaxNumber] = useState('US#8821');
  const [employeeCount, setEmployeeCount] = useState(0);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [validatedData, setValidatedData] = useState<KycForm | null>(null);
  const [crashError, setCrashError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCrashError(null);

    const rawData = {
      companyName,
      email,
      taxNumber,
      employeeCount: Number(employeeCount),
    };

    try {
      // 🔴 BUG #2: `.parse()` THROWS an exception instead of returning a result object!
      const data = KycSchema.safeParse(rawData);
      // console.log(data.error.flatten().fieldErrors)
      if (data.success) {
        setValidatedData(data.data);
        setFieldErrors({});
      } else {
        setFieldErrors(data.error.flatten().fieldErrors);
      }
    } catch (err: any) {
      // Caught the crash to display the trap to the user
      setCrashError(
        `💥 UNHANDLED EXCEPTION: KycSchema.parse() threw a ZodError! Use safeParse() instead!\n` +
        err.message
      );
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🏢 Corporate KYC Onboarding (Zod safeParse Trap)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Notice how calling <code>.parse()</code> on invalid data throws a runtime error instead of safe field errors.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #cbd5e1' }}>
        <form onSubmit={handleSubmit}>
          {/* Company Name */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Registered Company Name
            </label>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
            />
            {fieldErrors.companyName && (
              <span style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, display: 'block' }}>
                ⚠️ {fieldErrors.companyName[0]}
              </span>
            )}
          </div>

          {/* Email */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Compliance Officer Corporate Email
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
            />
            {fieldErrors.email && (
              <span style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, display: 'block' }}>
                ⚠️ {fieldErrors.email[0]}
              </span>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            {/* Tax Number */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Tax Identification Number (TIN)
              </label>
              <input
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
              {fieldErrors.taxNumber && (
                <span style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, display: 'block' }}>
                  ⚠️ {fieldErrors.taxNumber[0]}
                </span>
              )}
            </div>

            {/* Employee Count */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Total Employees
              </label>
              <input
                type="number"
                value={employeeCount}
                onChange={(e) => setEmployeeCount(Number(e.target.value))}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #94a3b8', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
              {fieldErrors.employeeCount && (
                <span style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, display: 'block' }}>
                  ⚠️ {fieldErrors.employeeCount[0]}
                </span>
              )}
            </div>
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
            Verify & Onboard Organization
          </button>
        </form>

        {/* Crash Message */}
        {crashError && (
          <div style={{ marginTop: '1.25rem', padding: '0.75rem', background: '#fee2e2', border: '1px solid #fecdd3', borderRadius: 6, color: '#991b1b', fontSize: '0.85rem' }}>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
              {crashError}
            </pre>
          </div>
        )}

        {/* Validated Success Badge */}
        {validatedData && !crashError && (
          <div style={{ marginTop: '1.25rem', padding: '0.75rem', background: '#dcfce7', borderRadius: 6, fontSize: '0.85rem', color: '#166534' }}>
            🎉 <strong>KYC Verified Successfully:</strong> {validatedData.companyName} (TIN: {validatedData.taxNumber}) — {validatedData.employeeCount} employees.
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
            Is <code>KycSchema.safeParse()</code> used instead of throwing <code>.parse()</code>?
          </li>
          <li>
            Are validation errors mapped to field-specific messages using <code>result.error.flatten().fieldErrors</code>?
          </li>
          <li>
            Does valid data successfully populate <code>validatedData</code>?
          </li>
        </ul>
      </div>
    </div>
  );
}
