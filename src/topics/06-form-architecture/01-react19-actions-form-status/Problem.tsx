import React, { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 6.1: REACT 19 ACTIONS & THE useFormStatus CONTEXT TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are upgrading an enterprise user profile form to React 19's Action paradigm.
 * The original developer attempted to use `useFormStatus` to show a loading spinner
 * and disable the submit button during submission.
 * 
 * Open the live preview:
 * 1. Type a username (e.g. "Sarah Connor") and click "Save Profile Changes".
 * 2. Look closely at the submit button while the simulated 1.2-second network request runs:
 *    - The button is NOT disabled!
 *    - The text does NOT change to "Saving profile..."!
 *    - You can click it multiple times, triggering duplicate submissions!
 * 
 * Why?
 * Look at where `useFormStatus()` is called:
 * The developer called `const { pending } = useFormStatus();` directly inside `Problem`
 * (the component that renders `<form>`)!
 * 
 * ⚠️ THE REACT 19 useFormStatus TRAP (Exam Classic):
 * `useFormStatus` is a Context-based hook! It reads status strictly from a `<form>`
 * higher up in the component tree.
 * When called inside the same component that renders `<form action={...}>`, there is
 * NO parent `<form>` provider above it yet, so `pending` is ALWAYS `false`!
 * 
 * 🎯 YOUR MISSION:
 * 1. Fix the `useFormStatus` Architecture:
 *    - Extract the submit button into a separate child component: `<SubmitButton />`.
 *    - Render `<SubmitButton />` INSIDE the `<form>` element.
 *    - Inside `<SubmitButton />`, call `useFormStatus()` to read `pending`.
 * 
 * 2. Wire `useActionState`:
 *    - Ensure `updateUserAction` handles `(prevState, formData)` properly.
 *    - Display the server message/error returned in `state`.
 * 
 * 3. Verify:
 *    - Clicking submit immediately disables the button and displays "⏳ Saving profile...".
 *    - Multiple rapid clicks are blocked while the action is pending.
 *    - Success message displays the saved name after resolution.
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

// Async Server/Client Action simulating database save
async function updateProfileAction(
  _prevState: FormResult,
  formData: FormData
): Promise<FormResult> {
  const name = formData.get('fullName') as string;
  const role = formData.get('role') as string;

  // Simulate network latency (1000ms)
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

const SubmitButton = () => {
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
  )
}

export function Problem() {
  const [state, formAction] = useActionState(updateProfileAction, INITIAL_RESULT);

  // 🔴 BUG: Calling `useFormStatus` inside the component that declares <form>!
  // In React 19, `useFormStatus` searches for a parent <form> in context.
  // Because <form> is a child of this component, `pending` is ALWAYS false here!


  return (
    <div style={{ maxWidth: 640, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          👤 User Profile (React 19 useFormStatus Trap)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Submit the form. Notice the button fails to show a pending state because of the hook location.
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

          {/* 🔴 BUG: This button reads `pending` from above, which is perpetually FALSE! */}
          <SubmitButton />
        </form>

        {/* Action Result Feedback */}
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

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Is <code>useFormStatus()</code> called from a dedicated child component (e.g. <code>&lt;SubmitButton /&gt;</code>) rendered <em>inside</em> the <code>&lt;form&gt;</code>?
          </li>
          <li>
            Does the submit button become disabled with <strong>"⏳ Saving profile..."</strong> while the action executes?
          </li>
          <li>
            Are duplicate clicks prevented during the 1-second simulated network action?
          </li>
        </ul>
      </div>
    </div>
  );
}
