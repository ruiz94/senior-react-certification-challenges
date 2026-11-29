import React, { createContext, useContext, useState } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 3.1: COMPOUND COMPONENTS & THE CLONEELEMENT SHALLOW TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You have been handed an enterprise Settings Panel with a compound <Tabs> component.
 * The original developer implemented <Tabs> using `React.Children.map` and `React.cloneElement`
 * to implicitly pass `activeTab` and `onSelect` down to child elements.
 * 
 * Try clicking the tabs in the live preview:
 * 
 * 1. Click "👤 Profile" -> Works! It's a direct child of <Tabs>.
 * 
 * 2. Click "🔒 Security" -> Notice the "Audit Log Counter" below stays at 0!
 *    The developer's `cloneElement` logic or `Tab` click implementation overwrote or
 *    dropped the custom `onClick` prop passed by the consumer!
 * 
 * 3. Click "💳 Billing & Plans" -> IT DOES NOT SWITCH TABS AT ALL!
 *    Why? The design team wrapped "Billing & Plans" in a `<div className="tab-pill-wrapper">`
 *    to display a "PRO" badge.
 *    Because `React.Children.map` only inspects DIRECT children, `cloneElement` passed
 *    the `onSelect` callback and `activeTab` state to the `<div>` wrapper, leaving the
 *    inner `<Tabs.Tab>` completely unattached and non-functional!
 * 
 * 4. Outside Context Safety:
 *    If an engineer mistakenly renders `<Tabs.Tab>` or `<Tabs.Panel>` outside a `<Tabs>`
 *    wrapper, `cloneElement` provides zero runtime safety or invariant errors.
 * 
 * 🎯 YOUR MISSION:
 * Refactor this component from the legacy `cloneElement` / `Children.map` pattern
 * to the modern, robust Compound Component pattern using React Context:
 * 
 * 1. Create a `TabsContext` and a custom hook `useTabsContext()`.
 *    - The hook MUST throw a descriptive Error if called outside a `<Tabs>` provider:
 *      "Tabs compound components must be used within a <Tabs> provider"
 * 
 * 2. Refactor `<Tabs>`:
 *    - Store `activeTab` state inside `<Tabs>`.
 *    - Wrap `children` with `TabsContext.Provider`.
 *    - Remove all `React.Children.map` and `React.cloneElement`!
 * 
 * 3. Refactor Compound Sub-components:
 *    - `Tabs.List`: Simply renders container `<div role="tablist">{children}</div>`.
 *    - `Tabs.Tab`: Consumes `useTabsContext()`. Renders `<button role="tab">`.
 *      MUST compose the user's `onClick` prop with tab selection!
 *    - `Tabs.Panel`: Consumes `useTabsContext()`. Only renders children when `activeTab === id`.
 * 
 * 4. Verify:
 *    - Clicking "💳 Billing & Plans" (nested inside the wrapper `<div>`) switches the tab.
 *    - Clicking "🔒 Security" switches the tab AND increments the Audit Log Counter.
 *    - Arbitrary JSX nesting is fully supported!
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 🔴 BROKEN LEGACY IMPLEMENTATION (Using Children.map & cloneElement)
// ============================================================================

const TabsContext = createContext(null);

const useTabsContext = () => {
  const context = useContext(TabsContext)

  if (!context) {
    throw new Error("Tabs compound components must be used within a <Tabs> provider")
  }
  return context;
}

interface InjectedTabProps {
  activeTab?: string;
  onSelect?: (id: string) => void;
}

interface TabsProps {
  defaultTab: string;
  children: React.ReactNode;
}

export function Tabs({ defaultTab, children }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  // 🔴 PITFALL: Children.map only traverses direct top-level children!
  // Any component wrapped in a layout <div> will NOT receive these cloned props.
  return (
    <div className="tabs-container">
      <TabsContext.Provider value={{ activeTab, onSelect: setActiveTab }}>
        {/* {React.Children.map(children, (child) => {
          if (!React.isValidElement(child)) {
            return child;
          }

          // 🔴 cloneElement shallowly merges props onto the immediate child node.
          // If child is a <div>, the <div> gets activeTab and onSelect, not the <Tabs.Tab> inside!
          return React.cloneElement(child as React.ReactElement<InjectedTabProps>, {
            activeTab,
            onSelect: setActiveTab,
          });
        })} */}
        {children}
      </TabsContext.Provider>
    </div>
  );
}

// Sub-component: Tabs.List
Tabs.List = function TabsList({ children }: { children: React.ReactNode }) {
  // 🔴 Notice: In cloneElement pattern, Tabs.List must ALSO map its children
  // to pass down props, which breaks the moment there's another wrapper div!
  return <div role="tablist" className="tabs-list-bar">{children}</div>;
};

// Sub-component: Tabs.Tab
interface TabProps extends InjectedTabProps {
  id: string;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

Tabs.Tab = function Tab({ id, children, onClick: _userOnClick }: TabProps) {
  const { activeTab, onSelect } = useTabsContext();
  const isActive = activeTab === id;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      className={`tab-btn ${isActive ? 'active' : ''}`}
      onClick={(e) => {
        // 🔴 BUG: The original developer forgot to call `_userOnClick(e)`!
        // The consumer's custom onClick handler is completely ignored!
        _userOnClick?.(e);
        onSelect?.(id);
      }}
    >
      {children}
    </button>
  );
};

// Sub-component: Tabs.Panel
interface PanelProps extends InjectedTabProps {
  id: string;
  children: React.ReactNode;
}

Tabs.Panel = function Panel({ id, children }: PanelProps) {
  const { activeTab } = useTabsContext();
  // If activeTab is undefined (because of broken cloneElement), it never shows!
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
// 🖥️ CONSUMER INTERFACE (Interactive Demo to test the bugs)
// ============================================================================

export function Problem() {
  const [auditLogCount, setAuditLogCount] = useState(0);

  const handleSecurityAuditClick = () => {
    setAuditLogCount((prev) => prev + 1);
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          🏢 Workspace Settings (Broken cloneElement)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Test the tabs below. Notice how nested tabs fail to activate and custom click handlers are ignored.
        </p>
      </div>

      <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 10, border: '1px solid #e2e8f0' }}>
        <Tabs defaultTab="profile">
          <Tabs.List>
            {/* Direct child: works with cloneElement */}
            <Tabs.Tab id="profile">
              👤 Profile
            </Tabs.Tab>

            {/* Custom onClick handler: ignored due to prop collision/omission */}
            <Tabs.Tab id="security" onClick={handleSecurityAuditClick}>
              🔒 Security & 2FA
            </Tabs.Tab>

            {/* 🔴 NESTED IN A WRAPPER DIV: Breaks completely in cloneElement! */}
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
                  {auditLogCount === 0 && (
                    <span style={{ color: '#b91c1c', marginLeft: 8 }}>
                      (⚠️ Clicking the Security tab should increment this!)
                    </span>
                  )}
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

      {/* Debug Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Does clicking <strong>"💳 Billing & Plans"</strong> display the Enterprise Subscription panel?
            <em> (Currently broken because of the wrapper &lt;div&gt;)</em>
          </li>
          <li>
            Does clicking <strong>"🔒 Security & 2FA"</strong> increment the Security Audit Log counter?
            <em> (Currently broken because custom onClick is dropped)</em>
          </li>
          <li>
            Does the code use <code>createContext</code> and <code>useTabsContext()</code> instead of <code>React.cloneElement</code>?
          </li>
        </ul>
      </div>
    </div>
  );
}
