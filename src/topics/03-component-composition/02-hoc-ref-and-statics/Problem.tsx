import React, { useState, useRef, useEffect } from 'react';
import hoistNonReactStatics from 'hoist-non-react-statics';
/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 3.2: HIGHER-ORDER COMPONENTS (HOCs) - THE LOST REFS & STATICS TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are working on an enterprise Fintech security console.
 * A developer wrapped the core `<SecureCredentialInput>` with a legacy HOC
 * called `withSecurityAudit`.
 * 
 * Try interacting with the live preview:
 * 
 * 1. Look at "Supported Ciphers":
 *    It's EMPTY or crashed! The developer attached static metadata:
 *    `SecureCredentialInput.supportedCiphers = ['AES-GCM-256', 'ChaCha20-Poly1305', 'RSA-PSS-4096']`
 *    Because `withSecurityAudit` creates a new wrapper component without hoisting
 *    statics, `AuditedCredentialInput.supportedCiphers` is UNDEFINED!
 * 
 * 2. Click "⚡ Auto-Focus & Authorize":
 *    An alert or error occurs: `inputRef.current is null`!
 *    Refs passed to an HOC attach to the wrapper instance rather than the
 *    target DOM element unless `React.forwardRef` is properly implemented.
 * 
 * 3. React DevTools Display Name:
 *    The component shows up as `Anonymous` in React DevTools, making debugging difficult.
 * 
 * 🎯 YOUR MISSION:
 * Fix the legacy HOC `withSecurityAudit`:
 * 
 * 1. Implement Ref Forwarding:
 *    Use `React.forwardRef` to forward the ref to the underlying `WrappedComponent`.
 * 
 * 2. Hoist Static Properties:
 *    Copy non-React statics from `WrappedComponent` onto the returned HOC wrapper
 *    (e.g., `supportedCiphers` and `formatCipher`).
 * 
 * 3. Set Display Name:
 *    Set `displayName = withSecurityAudit(${wrappedName})`.
 * 
 * 4. Verify:
 *    - Supported Ciphers badge list renders all 3 cipher badges.
 *    - Clicking "⚡ Auto-Focus & Authorize" focuses the secret key input directly.
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 🔴 BROKEN LEGACY HOC (Lacks forwardRef, static hoisting, and displayName)
// ============================================================================

interface WithAuditProps {
  auditActionName: string;
}

export function withSecurityAudit<P extends object>(
  WrappedComponent: React.ComponentType<P>
) {
  // 🔴 BUG #1: Standard functional component drops refs!
  // In React, refs passed to this HOC attach to nothing or fail to reach WrappedComponent.
  function AuditWrapper(props: P & WithAuditProps, ref: React.Ref<HTMLInputElement>) {
    const { auditActionName, ...rest } = props;

    useEffect(() => {
      console.log(`[AUDIT LOG] Action initiated: ${auditActionName}`);
    }, [auditActionName]);

    return <WrappedComponent {...(rest as P)} ref={ref} />;
  }



  // 🔴 BUG #2: Missing static property hoisting!
  // Any static properties or methods on WrappedComponent are lost.

  // 🔴 BUG #3: Missing displayName for DevTools!
  AuditWrapper.displayName = `withSecurityAudit(${WrappedComponent.displayName || WrappedComponent.name})`;
  const ForwardedWrapper = React.forwardRef(AuditWrapper)

  return hoistNonReactStatics(ForwardedWrapper, WrappedComponent);
}

// ============================================================================
// 📦 TARGET COMPONENT WITH STATICS
// ============================================================================

export interface SecureCredentialInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  ref?: React.Ref<HTMLInputElement>;
}

// Inner component definition
function RawCredentialInput(
  props: SecureCredentialInputProps & { ref?: React.Ref<HTMLInputElement> }
) {
  const { label, value, onChange, placeholder, ref } = props;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
        {label}
      </label>
      <input
        ref={ref}
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          padding: '0.6rem 0.8rem',
          borderRadius: 6,
          border: '1px solid #94a3b8',
          fontSize: '0.95rem',
          fontFamily: 'monospace',
          outline: 'none',
        }}
      />
    </div>
  );
}

// Attach static members
RawCredentialInput.supportedCiphers = [
  'AES-GCM-256',
  'ChaCha20-Poly1305',
  'RSA-PSS-4096',
];

RawCredentialInput.formatCipher = (cipher: string) => `🔒 ${cipher}`;

// Export wrapped version
export const AuditedCredentialInput = withSecurityAudit(RawCredentialInput);

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo to test the bugs)
// ============================================================================

export function Problem() {
  const [apiKey, setApiKey] = useState('sk_live_9a8f7c6e5d4b3a2');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Access static property on the wrapped component
  // In the broken HOC, (AuditedCredentialInput as any).supportedCiphers is UNDEFINED!
  const ciphers: string[] | undefined = (AuditedCredentialInput as any).supportedCiphers;

  const handleAutoFocus = () => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
      setStatusMessage('✅ Successfully focused input via forwarded ref!');
    } else {
      setStatusMessage('❌ FAILED: inputRef.current is null! The HOC swallowed the ref.');
    }
  };

  return (
    <div style={{ maxWidth: 650, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🛡️ Enterprise Key Vault (Broken HOC)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Test the HOC below. Static members are lost and refs cannot reach the input DOM element.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #e2e8f0' }}>
        {/* Static Properties Display */}
        <div style={{ marginBottom: '1.25rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
            Supported Ciphers (Static Metadata):
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
            {ciphers && ciphers.length > 0 ? (
              ciphers.map((c) => (
                <span
                  key={c}
                  style={{
                    background: '#e0e7ff',
                    color: '#3730a3',
                    padding: '0.2rem 0.6rem',
                    borderRadius: 999,
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}
                >
                  🔒 {c}
                </span>
              ))
            ) : (
              <div
                style={{
                  background: '#fee2e2',
                  color: '#991b1b',
                  padding: '0.4rem 0.8rem',
                  borderRadius: 6,
                  fontSize: '0.85rem',
                  fontWeight: 600,
                }}
              >
                ⚠️ BUG: `AuditedCredentialInput.supportedCiphers` is UNDEFINED! (Statics stripped by HOC)
              </div>
            )}
          </div>
        </div>

        {/* Form and Ref Test */}
        <AuditedCredentialInput
          ref={inputRef}
          label="Production API Secret"
          value={apiKey}
          onChange={setApiKey}
          auditActionName="CREDENTIAL_ACCESS"
          placeholder="Enter vault secret..."
        />

        <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            onClick={handleAutoFocus}
            style={{
              background: '#0284c7',
              color: '#ffffff',
              border: 'none',
              borderRadius: 6,
              padding: '0.5rem 1rem',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
          >
            ⚡ Auto-Focus & Authorize
          </button>
        </div>

        {statusMessage && (
          <div
            style={{
              marginTop: '1rem',
              padding: '0.6rem 0.8rem',
              borderRadius: 6,
              fontSize: '0.85rem',
              background: statusMessage.startsWith('✅') ? '#dcfce7' : '#fee2e2',
              color: statusMessage.startsWith('✅') ? '#166534' : '#991b1b',
              fontWeight: 500,
            }}
          >
            {statusMessage}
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
            Are static properties (<code>supportedCiphers</code>, <code>formatCipher</code>) preserved on the wrapped component?
          </li>
          <li>
            Does clicking <strong>"⚡ Auto-Focus & Authorize"</strong> focus the DOM input using <code>inputRef.current</code>?
          </li>
          <li>
            Does the wrapper have a meaningful <code>displayName</code> for React DevTools?
          </li>
        </ul>
      </div>
    </div>
  );
}
