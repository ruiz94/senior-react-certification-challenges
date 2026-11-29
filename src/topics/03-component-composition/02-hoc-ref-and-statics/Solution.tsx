import React, { useState, useRef, useEffect, forwardRef } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 3.2: PRESERVING REFS, STATICS & DISPLAYNAME IN HOCs
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL BEST PRACTICES:
 * 1. Ref Forwarding: Use `forwardRef` so parent components can obtain a ref to the
 *    underlying DOM node or component instance.
 * 2. Static Hoisting: Manually copy or hoist static properties and methods attached
 *    to `WrappedComponent` onto the returned HOC wrapper function.
 * 3. DisplayName Synthesis: Set `displayName = withSecurityAudit(${name})` so React
 *    DevTools displays clear, navigable component hierarchies.
 * 4. React 19 Note: In React 19, functional components can accept `ref` directly as a
 *    prop, but `forwardRef` remains essential for universal HOC library compatibility
 *    and clean static hoisting.
 * ---------------------------------------------------------------------------
 */

interface WithAuditProps {
  auditActionName: string;
}

export function withSecurityAudit<P extends object, TRef = HTMLInputElement>(
  WrappedComponent: React.ComponentType<P & { ref?: React.Ref<TRef> }>
) {
  // 1. Ref forwarding wrapper
  const AuditWrapper = forwardRef<TRef, P & WithAuditProps>((props, ref) => {
    const { auditActionName, ...rest } = props;

    useEffect(() => {
      console.log(`[AUDIT LOG] Action initiated: ${auditActionName}`);
    }, [auditActionName]);

    // Forward ref cleanly to the wrapped component
    return <WrappedComponent {...(rest as P)} ref={ref} />;
  });

  // 2. Synthesize clear displayName for React DevTools
  const wrappedName = WrappedComponent.displayName || WrappedComponent.name || 'Component';
  AuditWrapper.displayName = `withSecurityAudit(${wrappedName})`;

  // 3. Hoist static properties and methods
  // (In production apps without extra dependencies, Object.assign or a statics helper is standard)
  const knownReactStatics = new Set([
    'displayName',
    'defaultProps',
    'propTypes',
    'type',
    '$$typeof',
    'render',
  ]);

  for (const key of Object.getOwnPropertyNames(WrappedComponent)) {
    if (!knownReactStatics.has(key)) {
      const descriptor = Object.getOwnPropertyDescriptor(WrappedComponent, key);
      if (descriptor) {
        Object.defineProperty(AuditWrapper, key, descriptor);
      }
    }
  }

  return AuditWrapper as typeof AuditWrapper & typeof WrappedComponent;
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
// 🖥️ CONSUMER INTERFACE (Interactive Demo verifying all criteria)
// ============================================================================

export function Solution() {
  const [apiKey, setApiKey] = useState('sk_live_9a8f7c6e5d4b3a2');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Access static property on the wrapped component
  const ciphers: string[] = AuditedCredentialInput.supportedCiphers || [];

  const handleAutoFocus = () => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
      setStatusMessage('✅ Successfully focused input via forwarded ref!');
    } else {
      setStatusMessage('❌ FAILED: inputRef.current is null!');
    }
  };

  return (
    <div style={{ maxWidth: 650, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🛡️ Enterprise Key Vault (Solution HOC)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          HOC with ref forwarding, static property hoisting, and explicit displayName.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 10, border: '1px solid #e2e8f0' }}>
        {/* Static Properties Display */}
        <div style={{ marginBottom: '1.25rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
            Supported Ciphers (Preserved Statics):
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
            {ciphers.map((c) => (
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
            ))}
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
              background: '#dcfce7',
              color: '#166534',
              fontWeight: 500,
            }}
          >
            {statusMessage}
          </div>
        )}
      </div>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li><code>forwardRef</code> preserves the ref through the HOC layer to the underlying DOM input.</li>
          <li>Static properties (<code>supportedCiphers</code>) are hoisted onto the wrapper.</li>
          <li><code>displayName</code> is synthesized as <code>withSecurityAudit(RawCredentialInput)</code>.</li>
        </ul>
      </div>
    </div>
  );
}
