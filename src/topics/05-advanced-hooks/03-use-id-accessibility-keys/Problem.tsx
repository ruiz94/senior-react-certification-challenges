import React, { useState, useId } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 5.3: useId HYDRATION STABILITY & THE LIST KEY TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are auditing an enterprise security access form with dynamic emergency contacts.
 * The original developer made several serious architectural and accessibility errors:
 * 
 * 1. Calling `useId()` inside a Loop (Rules of Hooks Violation):
 *    Look at the emergency contacts list in `Problem.tsx`:
 *    `{contacts.map((contact) => {`
 *    `  const itemKey = useId(); // 🔴 VIOLATION: Hooks cannot be called in loops!`
 *    `  return <li key={itemKey}>...</li>`
 *    `})}`
 *    Furthermore, using `useId()` as a React list `key` is an **Exam Trap Anti-Pattern**!
 *    `useId` generates tree-positional IDs, which scramble React reconciliation when
 *    items are reordered or removed. List keys MUST use domain entity IDs!
 * 
 * 2. Global Counter Hydration Mismatch:
 *    Look at the main input fields: The developer generated IDs using an incremental counter:
 *    `let counter = 0; const emailId = 'field-' + counter++;`
 *    In Server-Side Rendering (Next.js / SSR), client hydration fails with:
 *    "Hydration failed: attribute 'id' did not match server='field-1' client='field-3'"
 * 
 * 3. Broken Accessibility (WAI-ARIA):
 *    The email helper hint and error message are visually floating below the input,
 *    but screen readers have no connection to them because `aria-describedby` is missing.
 * 
 * 🎯 YOUR MISSION:
 * 1. Fix the top-level form identifiers using `useId()`:
 *    - Call `const baseId = useId()` once at the top of the component.
 *    - Derive sub-IDs deterministically:
 *      `const emailInputId = `${baseId}-email`;`
 *      `const emailHintId = `${baseId}-email-hint`;`
 *      `const emailErrorId = `${baseId}-email-error`;`
 * 
 * 2. Proper WAI-ARIA Pairing:
 *    - Wire `<label htmlFor={emailInputId}>`.
 *    - Wire `<input id={emailInputId} aria-describedby={`${emailHintId} ${emailErrorId}`} />`.
 * 
 * 3. Fix the Dynamic List Keys:
 *    - Remove `useId()` from the `.map()` loop!
 *    - Use the stable domain identifier `contact.id` as the React `key`.
 * 
 * 4. Verify:
 *    - Adding or removing emergency contacts works without Rules of Hooks violations.
 *    - Screen reader accessibility diagnostics report 100% compliant pairings.
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 🔴 BROKEN CODE WITH HYDRATION & HOOKS BUGS
// ============================================================================

export interface EmergencyContact {
  id: string; // Domain ID (e.g. 'contact-101')
  name: string;
  phone: string;
}

const INITIAL_CONTACTS: EmergencyContact[] = [
  { id: 'contact-1', name: 'DevOps On-Call SRE', phone: '+1 (555) 019-2834' },
  { id: 'contact-2', name: 'Chief Security Officer', phone: '+1 (555) 014-9921' },
];

// 🔴 BUG: Global counter causes SSR hydration divergence!
// let globalCounter = 0;

export function Problem() {
  const [email, setEmail] = useState('');
  const [contacts, setContacts] = useState<EmergencyContact[]>(INITIAL_CONTACTS);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  // 🔴 BUG: Using global incremental counter creates SSR hydration mismatches
  const uniqueId = useId();
  const emailInputId = `security-input-${uniqueId}`;
  const emailHintId = `security-hint-${uniqueId}`;

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) return;

    const newContact: EmergencyContact = {
      id: `contact-${Date.now()}`,
      name: newContactName.trim(),
      phone: newContactPhone.trim(),
    };

    setContacts((prev) => [...prev, newContact]);
    setNewContactName('');
    setNewContactPhone('');
  };

  const handleRemoveContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🛡️ Enterprise Security Credentials (useId Traps)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Inspect the input accessibility pairings and dynamic contact list keys.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #cbd5e1' }}>
        {/* Form Field Group */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label
            htmlFor={emailInputId}
            style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: '#1e293b', marginBottom: 4 }}
          >
            Authorized Security Admin Email
          </label>

          <input
            id={emailInputId}
            aria-describedby={emailHintId}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@enterprise.corp"
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              borderRadius: 6,
              border: '1px solid #94a3b8',
              fontSize: '0.9rem',
              boxSizing: 'border-box',
            }}
          />

          <div
            id={emailHintId}
            style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4 }}
          >
            ℹ️ Must match hardware FIDO2 key owner. Linked via aria-describedby.
          </div>
        </div>

        {/* Dynamic List Section */}
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
          <h4 style={{ margin: '0 0 0.75rem 0', color: '#0f172a' }}>
            🚨 Emergency Incident Escalation Contacts
          </h4>

          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1rem 0' }}>
            {contacts.map((contact, index) => {
              // 🔴 POTENTIAL TRAP / ANTI-PATTERN:
              // Some developers attempt: `const hookId = useId();` inside this loop!
              // (Which violates the Rules of Hooks). Or using array index `key={index}`!
              return (
                <li
                  key={contact.id} // 🔴 BUG: Using array index or unstable ID breaks reconciliation on deletion
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.6rem 0.8rem',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 6,
                    marginBottom: 6,
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>{contact.name}</strong>
                    <span style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: 8 }}>
                      {contact.phone}
                    </span>
                  </div>

                  <button
                    onClick={() => handleRemoveContact(contact.id)}
                    style={{
                      background: 'transparent',
                      border: '1px solid #fca5a5',
                      color: '#dc2626',
                      borderRadius: 4,
                      padding: '0.25rem 0.5rem',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>

          <form onSubmit={handleAddContact} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
              placeholder="Contact Name..."
              style={{ flex: 1, minWidth: 140, padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
            />
            <input
              type="text"
              value={newContactPhone}
              onChange={(e) => setNewContactPhone(e.target.value)}
              placeholder="Phone..."
              style={{ flex: 1, minWidth: 140, padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
            />
            <button
              type="submit"
              style={{
                background: '#0284c7',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '0.4rem 0.8rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Add Contact
            </button>
          </form>
        </div>
      </div>

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Are IDs derived from a single top-level <code>useId()</code> call (eliminating global counters)?
          </li>
          <li>
            Is the input linked to both its label (<code>htmlFor</code>) and hint (<code>aria-describedby</code>)?
          </li>
          <li>
            Does the contacts list use stable domain IDs (<code>contact.id</code>) as React keys?
          </li>
        </ul>
      </div>
    </div>
  );
}
