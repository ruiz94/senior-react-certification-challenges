import React, { createContext, useContext, useState } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 3.1: COMPOUND COMPONENTS WITH CONTEXT API
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL ADVANTAGES:
 * 1. Arbitrary Depth Nesting: Sub-components consume `TabsContext` directly,
 *    allowing them to be wrapped in layout divs, styling wrappers, or tooltips
 *    without breaking props delivery.
 * 2. Prop Safety & Event Composition: `onClick` handlers passed by consumers
 *    are safely chained alongside the internal `onSelect(id)` handler.
 * 3. Invariant Safety: `useTabsContext()` throws a descriptive error if a
 *    sub-component is accidentally rendered outside `<Tabs>`.
 * 4. Explicit Interface: No silent prop collisions or implicit prop injections.
 * ---------------------------------------------------------------------------
 */

interface TabsContextValue {
  activeTab: string;
  onSelect: (id: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs compound components must be used within a <Tabs> provider');
  }
  return context;
}

interface TabsProps {
  defaultTab: string;
  children: React.ReactNode;
}

export function Tabs({ defaultTab, children }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <TabsContext.Provider value={{ activeTab, onSelect: setActiveTab }}>
      <div className="tabs-container">
        {children}
      </div>
    </TabsContext.Provider>
  );
}

// Sub-component: Tabs.List
Tabs.List = function TabsList({ children }: { children: React.ReactNode }) {
  return (
    <div role="tablist" className="tabs-list-bar">
      {children}
    </div>
  );
};

// Sub-component: Tabs.Tab
interface TabProps {
  id: string;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

Tabs.Tab = function Tab({ id, children, onClick }: TabProps) {
  const { activeTab, onSelect } = useTabsContext();
  const isActive = activeTab === id;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // ✅ Safely invoke consumer's onClick handler
    onClick?.(e);
    // ✅ Switch active tab
    onSelect(id);
  };

  return (
    <button
      role="tab"
      aria-selected={isActive}
      className={`tab-btn ${isActive ? 'active' : ''}`}
      onClick={handleClick}
    >
      {children}
    </button>
  );
};

// Sub-component: Tabs.Panel
interface PanelProps {
  id: string;
  children: React.ReactNode;
}

Tabs.Panel = function Panel({ id, children }: PanelProps) {
  const { activeTab } = useTabsContext();

  if (activeTab !== id) {
    return null;
  }

  return (
    <div role="tabpanel" className="tab-panel-content">
      {children}
    </div>
  );
};

// ============================================================================
// 🖥️ CONSUMER INTERFACE (Interactive Demo verifying all criteria)
// ============================================================================

export function Solution() {
  const [auditLogCount, setAuditLogCount] = useState(0);

  const handleSecurityAuditClick = () => {
    setAuditLogCount((prev) => prev + 1);
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🏢 Workspace Settings (Context API Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Compound component backed by React Context. Deeply nested children work seamlessly.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 10, border: '1px solid #e2e8f0' }}>
        <Tabs defaultTab="profile">
          <Tabs.List>
            {/* Direct child */}
            <Tabs.Tab id="profile">
              👤 Profile
            </Tabs.Tab>

            {/* Custom onClick handler composed safely */}
            <Tabs.Tab id="security" onClick={handleSecurityAuditClick}>
              🔒 Security & 2FA
            </Tabs.Tab>

            {/* ✅ Deeply nested inside layout wrapper div — works perfectly with Context! */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                position: 'relative',
              }}
            >
              <Tabs.Tab id="billing">
                💳 Billing & Plans
              </Tabs.Tab>
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  background: '#6366f1',
                  color: '#ffffff',
                  padding: '0.15rem 0.4rem',
                  borderRadius: 4,
                  marginLeft: 4,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                PRO
              </span>
            </div>
          </Tabs.List>

          <div style={{ marginTop: '1.25rem' }}>
            <Tabs.Panel id="profile">
              <div style={{ padding: '1rem', background: '#ffffff', borderRadius: 8, border: '1px solid #cbd5e1' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Public Profile</h4>
                <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem' }}>
                  Manage your display name, public bio, and enterprise avatar.
                </p>
              </div>
            </Tabs.Panel>

            <Tabs.Panel id="security">
              <div style={{ padding: '1rem', background: '#ffffff', borderRadius: 8, border: '1px solid #cbd5e1' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Security Credentials</h4>
                <p style={{ margin: '0 0 0.75rem 0', color: '#475569', fontSize: '0.88rem' }}>
                  Hardware FIDO2 keys and Two-Factor Authentication settings.
                </p>
                <div style={{ fontSize: '0.85rem', color: '#0369a1', background: '#e0f2fe', padding: '0.5rem 0.75rem', borderRadius: 6 }}>
                  🛡️ Security Audit Log Invocations: <strong>{auditLogCount}</strong>
                  <span style={{ color: '#166534', marginLeft: 8, fontWeight: 600 }}>
                    (✅ Safely invoked!)
                  </span>
                </div>
              </div>
            </Tabs.Panel>

            <Tabs.Panel id="billing">
              <div style={{ padding: '1rem', background: '#ffffff', borderRadius: 8, border: '1px solid #cbd5e1' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Enterprise Subscription</h4>
                <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem' }}>
                  Tier: <strong>Enterprise Platinum</strong> (32/50 seats allocated). Next renewal on Dec 1st.
                </p>
              </div>
            </Tabs.Panel>
          </div>
        </Tabs>
      </div>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Reference Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>Context API enables arbitrary JSX nesting (wrapper &lt;div&gt; does not block props).</li>
          <li>User event handlers (<code>onClick</code>) are composed and called alongside internal tab switching.</li>
          <li><code>useTabsContext()</code> throws an explicit runtime error when rendered outside <code>&lt;Tabs&gt;</code>.</li>
        </ul>
      </div>
    </div>
  );
}
