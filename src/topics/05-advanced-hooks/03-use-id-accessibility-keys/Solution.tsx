import React, { useState, useId } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 5.3: DETERMINISTIC useId & ACCESSIBLE WAI-ARIA PAIRING
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Deterministic Top-Level useId:
 *    `useId()` derives stable identifier prefixes based on the component's position
 *    in the React component tree. It is guaranteed to generate matching strings on
 *    both the server and client during SSR hydration.
 * 2. Prefix Derivation:
 *    Call `useId()` once at the top of the component and derive sub-element IDs:
 *    `${baseId}-email`, `${baseId}-hint`, `${baseId}-error`.
 * 3. WAI-ARIA Compliance:
 *    Explicitly link inputs with `<label htmlFor={inputId}>` and `<input aria-describedby={hintId}>`.
 * 4. List Keys vs DOM IDs:
 *    NEVER use `useId()` or array indices as React list keys. List keys require
 *    stable domain entity identifiers (`contact.id`) to preserve element identity
 *    and state across reorders and deletions.
 * ---------------------------------------------------------------------------
 */

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
}

const INITIAL_CONTACTS: EmergencyContact[] = [
  { id: 'contact-1', name: 'DevOps On-Call SRE', phone: '+1 (555) 019-2834' },
  { id: 'contact-2', name: 'Chief Security Officer', phone: '+1 (555) 014-9921' },
];

export function Solution() {
  const [email, setEmail] = useState('');
  const [contacts, setContacts] = useState<EmergencyContact[]>(INITIAL_CONTACTS);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  // ✅ 1. Call useId once at the top level
  const baseId = useId();

  // ✅ 2. Derive unique, deterministic sub-IDs for DOM accessibility
  const emailInputId = `${baseId}-email`;
  const emailHintId = `${baseId}-email-hint`;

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
          🛡️ Enterprise Security Credentials (Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Deterministic <code>useId</code> pairing and stable domain entity list keys.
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
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={emailHintId}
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
            ℹ️ Must match hardware FIDO2 key owner. Linked via <code>aria-describedby="{emailHintId}"</code>.
          </div>
        </div>

        {/* Dynamic List Section */}
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
          <h4 style={{ margin: '0 0 0.75rem 0', color: '#0f172a' }}>
            🚨 Emergency Incident Escalation Contacts
          </h4>

          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1rem 0' }}>
            {contacts.map((contact) => (
              <li
                key={contact.id} // ✅ Stable domain entity ID as React key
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
            ))}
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

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>Single top-level <code>useId()</code> generates matching hydration identifiers across SSR and client.</li>
          <li>Labels and inputs paired with <code>htmlFor</code> and <code>aria-describedby</code>.</li>
          <li>Dynamic list uses stable domain entity IDs (<code>contact.id</code>) rather than <code>useId()</code> or array indices.</li>
        </ul>
      </div>
    </div>
  );
}
