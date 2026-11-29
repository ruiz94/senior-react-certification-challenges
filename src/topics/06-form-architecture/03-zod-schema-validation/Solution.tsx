import React, { useState } from 'react';
import { z } from 'zod';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 6.3: SCHEMA VALIDATION WITH ZOD & SAFE PARSING
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Safe Parsing:
 *    Always use `.safeParse()` in UI handlers. It returns a discriminated union:
 *    `{ success: true, data } | { success: false, error }`, avoiding unhandled
 *    runtime exceptions that crash React components.
 * 2. Static Type Derivation:
 *    `type KycForm = z.infer<typeof KycSchema>` automatically creates TypeScript
 *    types from runtime validation rules, guaranteeing zero type drift.
 * 3. Field-Level Error Formatting:
 *    `result.error.flatten().fieldErrors` provides a clean dictionary of
 *    `{ [fieldName]: string[] }`, easily mapped beneath specific inputs.
 * ---------------------------------------------------------------------------
 */

export const KycSchema = z.object({
  companyName: z.string().min(3, 'Company name must be at least 3 characters'),
  email: z.string().email('Invalid corporate email address'),
  taxNumber: z
    .string()
    .min(4, 'Tax number too short')
    .regex(/^[A-Z0-9-]+$/, 'Tax ID must be uppercase alphanumeric (e.g. US-1234)'),
  employeeCount: z.number().min(1, 'Must have at least 1 employee'),
});

export type KycForm = z.infer<typeof KycSchema>;

interface FieldErrors {
  companyName?: string[];
  email?: string[];
  taxNumber?: string[];
  employeeCount?: string[];
}

export function Solution() {
  const [companyName, setCompanyName] = useState('Acme Corporation');
  const [email, setEmail] = useState('compliance@acme.corp');
  const [taxNumber, setTaxNumber] = useState('US-88219');
  const [employeeCount, setEmployeeCount] = useState(45);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [validatedData, setValidatedData] = useState<KycForm | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const rawData = {
      companyName,
      email,
      taxNumber,
      employeeCount: Number(employeeCount),
    };

    // ✅ Safe parsing returns a discriminated union without throwing runtime exceptions
    const result = KycSchema.safeParse(rawData);

    if (!result.success) {
      // Extract field-specific error messages
      setFieldErrors(result.error.flatten().fieldErrors);
      setValidatedData(null);
    } else {
      setFieldErrors({});
      setValidatedData(result.data);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🏢 Corporate KYC Onboarding (Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          <code>safeParse()</code> validates input data without throwing and provides field-level errors.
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

        {/* Validated Success Badge */}
        {validatedData && (
          <div style={{ marginTop: '1.25rem', padding: '0.75rem', background: '#dcfce7', borderRadius: 6, fontSize: '0.85rem', color: '#166534' }}>
            🎉 <strong>KYC Verified Successfully:</strong> {validatedData.companyName} (TIN: {validatedData.taxNumber}) — {validatedData.employeeCount} employees.
          </div>
        )}
      </div>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li><code>KycSchema.safeParse()</code> executes validation without throwing exceptions.</li>
          <li><code>result.error.flatten().fieldErrors</code> maps targeted error feedback under each input.</li>
          <li>TypeScript types inferred automatically with <code>z.infer&lt;typeof KycSchema&gt;</code>.</li>
        </ul>
      </div>
    </div>
  );
}
