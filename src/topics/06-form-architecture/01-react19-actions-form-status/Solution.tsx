import React, { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 6.1: REACT 19 ACTIONS & useFormStatus CONTEXT ARCHITECTURE
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Form Context Hierarchy:
 *    `useFormStatus` reads status strictly from a `<form>` ancestor via React Context.
 *    By extracting the button into `<SubmitButton />` and rendering it inside `<form>`,
 *    `useFormStatus` accurately receives `{ pending: true }` when submission starts.
 * 2. Automatic State Transitions:
 *    `useActionState` manages the asynchronous lifecycle, exposing `[state, formAction, isPending]`.
 * 3. Zero Prop Drilling:
 *    `<SubmitButton />` doesn't require any `isPending` or `disabled` props passed down;
 *    it reads context directly from the parent `<form>`.
 * ---------------------------------------------------------------------------
 */

export interface FormResult {
  success: boolean;
  message?: string;
  savedName?: string;
}

const INITIAL_RESULT: FormResult = {
  success: false,
};

async function updateProfileAction(
  _prevState: FormResult,
  formData: FormData
): Promise<FormResult> {
  const name = formData.get('fullName') as string;
  const role = formData.get('role') as string;

  await new Promise((res) => setTimeout(res, 1000));

  if (!name || name.trim().length < 3) {
    return {
      success: false,
      message: 'Full Name must be at least 3 characters long.',
    };
  }

  return {
    success: true,
    savedName: name.trim(),
    message: `Profile updated: ${name.trim()} (${role})`,
  };
}

// ✅ 1. Separate child component inside the <form> context
function SubmitButton() {
  // Reads pending state directly from parent <form>
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      style={{
        background: pending ? '#94a3b8' : '#0284c7',
        color: '#ffffff',
        border: 'none',
        borderRadius: 6,
        padding: '0.6rem 1.2rem',
        fontWeight: 600,
        fontSize: '0.9rem',
        cursor: pending ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {pending ? '⏳ Saving profile...' : 'Save Profile Changes'}
    </button>
  );
}

export function Solution() {
  const [state, formAction] = useActionState(updateProfileAction, INITIAL_RESULT);

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          👤 User Profile (React 19 Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          <code>useFormStatus</code> inside <code>&lt;SubmitButton /&gt;</code> correctly reflects pending actions.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #cbd5e1' }}>
        <form action={formAction}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Full Legal Name
            </label>
            <input
              name="fullName"
              defaultValue="Alex Morgan"
              placeholder="e.g. Alex Morgan"
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                borderRadius: 6,
                border: '1px solid #94a3b8',
                fontSize: '0.9rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Enterprise Role
            </label>
            <select
              name="role"
              defaultValue="Staff Engineer"
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                borderRadius: 6,
                border: '1px solid #94a3b8',
                fontSize: '0.9rem',
                boxSizing: 'border-box',
                background: '#ffffff',
              }}
            >
              <option value="Staff Engineer">Staff Engineer</option>
              <option value="Principal Architect">Principal Architect</option>
              <option value="Engineering Director">Engineering Director</option>
            </select>
          </div>

          {/* ✅ Rendered inside <form> so useFormStatus can access form context */}
          <SubmitButton />
        </form>

        {state.message && (
          <div
            style={{
              marginTop: '1.25rem',
              padding: '0.75rem',
              borderRadius: 6,
              fontSize: '0.88rem',
              background: state.success ? '#dcfce7' : '#fee2e2',
              color: state.success ? '#166534' : '#991b1b',
              fontWeight: 500,
            }}
          >
            {state.success ? '✅ ' : '❌ '}
            {state.message}
          </div>
        )}
      </div>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li><code>&lt;SubmitButton /&gt;</code> is a child component inside <code>&lt;form&gt;</code>.</li>
          <li><code>useFormStatus</code> receives <code>{'{ pending: true }'}</code> during the asynchronous action.</li>
          <li>Submit button automatically disables and displays loading indicator without prop drilling.</li>
        </ul>
      </div>
    </div>
  );
}
