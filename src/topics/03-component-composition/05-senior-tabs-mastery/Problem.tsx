import React, {
  Component,
  Suspense,
  use,
  useDeferredValue,
  useOptimistic,
  useState,
  useTransition,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { ErrorBoundary, useErrorBoundary } from 'react-error-boundary'

// ============================================================================
// 🛠️ MOCK SERVICES & ASYNC DATA (Pre-built for your practice)
// ============================================================================

// 1. Cached Promise for Suspense Tab
const analyticsPromiseCache = new Map<string, Promise<{ revenue: string; visitors: number; uptime: string }>>();

export function getAnalyticsData(key = 'analytics-2026') {
  if (!analyticsPromiseCache.has(key)) {
    const promise = new Promise<{ revenue: string; visitors: number; uptime: string }>((resolve) => {
      setTimeout(() => {
        resolve({
          revenue: '$148,290 USD',
          visitors: 34210,
          uptime: '99.98%',
        });
      }, 1500); // 1.5s network delay
    });
    analyticsPromiseCache.set(key, promise);
  }
  return analyticsPromiseCache.get(key)!;
}

// 2. Simulated Async Server Mutation for useOptimistic
export async function mockUpdateProjectName(newName: string): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return newName;
}

// 3. Mock 1,200 Team Members for useDeferredValue Filter
const mockTeamMembers = Array.from({ length: 1200 }, (_, i) => ({
  id: i + 1,
  name: `Team Engineer #${i + 1}`,
  role: i % 3 === 0 ? 'Senior React Engineer' : i % 2 === 0 ? 'Fullstack Architect' : 'Staff Platform Engineer',
  department: i % 4 === 0 ? 'Core Infrastructure' : 'UI Platform',
}));

// ============================================================================
// 🛡️ ERROR BOUNDARY COMPONENT
// ============================================================================
// interface ErrorBoundaryProps {
//   children: ReactNode;
//   fallback?: (error: Error, reset: () => void) => ReactNode;
// }

// interface ErrorBoundaryState {
//   hasError: boolean;
//   error: Error | null;
// }

// export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
//   constructor(props: ErrorBoundaryProps) {
//     super(props);
//     this.state = { hasError: false, error: null };
//   }

//   static getDerivedStateFromError(error: Error): ErrorBoundaryState {
//     return { hasError: true, error };
//   }

//   componentDidCatch(error: Error, errorInfo: ErrorInfo) {
//     console.error('ErrorBoundary caught an error:', error, errorInfo);
//   }

//   resetError = () => {
//     this.setState({ hasError: false, error: null });
//   };

//   render() {
//     if (this.state.hasError && this.state.error) {
//       if (this.props.fallback) {
//         return this.props.fallback(this.state.error, this.resetError);
//       }
//       return (
//         <div style={{ padding: '1.25rem', background: '#fee2e2', border: '1px solid #f87171', borderRadius: 8 }}>
//           <h4 style={{ color: '#991b1b', margin: '0 0 0.5rem 0' }}>🚨 Something went wrong!</h4>
//           <p style={{ color: '#b91c1c', fontSize: '0.9rem', margin: '0 0 1rem 0' }}>
//             {this.state.error.message}
//           </p>
//           <button
//             onClick={this.resetError}
//             style={{ padding: '0.4rem 0.8rem', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
//           >
//             🔄 Try Again / Reset View
//           </button>
//         </div>
//       );
//     }
//     return this.props.children;
//   }
// }

// ============================================================================
// 🎯 YOUR TASK 1: Implement <Tab>
// ============================================================================
export interface TabProps {
  name: string;
  children: ReactNode;
  /** Injected by Tabs or retrieved via context */
  isActive?: boolean;
  /** Injected by Tabs or retrieved via context */
  index?: number;
}

export function Tab({ name: _name, children, isActive: _isActive, index: _index }: TabProps) {
  // TODO: Implement Tab logic.
  // 1. Should check if this tab is active (either from injected props or context).
  // 2. If not active, return null.
  // 3. If active, render its children wrapped in <div role="tabpanel">.
  if (!_isActive) return null;
  return (
    <div role="tabpanel" id={`tabpanel-${_index}`} style={{ padding: '1rem', background: '#ffffff', borderRadius: 8, border: '1px solid #e2e8f0' }}>
      {children}
    </div>
  );
}

// ============================================================================
// 🎯 YOUR TASK 2: Implement <Tabs>
// ============================================================================
export interface TabsProps {
  defaultTab?: number;
  children: ReactNode;
}

export function Tabs({ defaultTab = 0, children }: TabsProps) {
  // TODO: Implement Tabs logic.
  // 1. State for activeTab (defaults to defaultTab).
  // 2. useTransition: wrap tab switching in startTransition to support Suspense without flash of fallback!
  // 3. PASS 1 (Headers): Use React.Children.map to render <div role="tablist"> with buttons for each Tab.
  //    Read child.props.name, set aria-selected, and trigger tab transition on click.
  // 4. PASS 2 (Content): Use React.Children.map + React.cloneElement (or Context) to render
  //    the active tab panel with { isActive, index }.
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (index: number) => {
    startTransition(() => {
      setActiveTab(index);
    });
  };

  return (
    <div className="tabs-container">
      {/* Pass 1: Render tab buttons */}
      <div role="tablist" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.5rem' }}>
        {React.Children.map(children, (child, index) => {
          if (!React.isValidElement<TabProps>(child)) return null;
          const isActive = index === activeTab;
          return (
            <button
              id={`tab-${index}`}
              key={index}
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(index)}
              aria-controls={`tabpanel-${index}`}
              style={{
                padding: '0.5rem 1rem',
                border: 'none',
                borderRadius: '6px 6px 0 0',
                background: isActive ? '#0284c7' : '#f1f5f9',
                color: isActive ? '#ffffff' : '#475569',
                fontWeight: isActive ? 600 : 500,
                cursor: 'pointer',
              }}
            >
              {child.props.name}
              {isPending && isActive && <span style={{ marginLeft: 6 }}>⏳</span>}
            </button>
          );
        })}
      </div>

      {/* Pass 2: Render active tab content */}
      <div style={{ opacity: isPending ? 0.6 : 1, transition: 'opacity 0.2s ease' }}>
        {React.Children.map(children, (child, index) => {
          if (!React.isValidElement<TabProps>(child)) return null;
          return React.cloneElement(child, {
            isActive: index === activeTab,
            index,
          });
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 🎯 YOUR TASK 3: Tab 1 - Settings & useOptimistic
// ============================================================================
export function ProjectSettingsTab() {
  const [projectName, setProjectName] = useState('Titan Enterprise Cloud');
  // const [isUpdating, setIsUpdating] = useState(false);
  const [isUpdating, startTransition] = useTransition()
  const { showBoundary } = useErrorBoundary()

  // TODO: Use useOptimistic to optimistically display the new project name instantly!
  // Hint: const [optimisticName, setOptimisticName] = useOptimistic(...)
  const [optimisticName, setOptimisticName] = useOptimistic(
    projectName,
    (_current, nextValue: string) => nextValue
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newName = (formData.get('name') as string)?.trim();
    if (!newName) return;

    // TODO: Trigger optimistic update, then wait for mockUpdateProjectName(newName)
    // setIsUpdating(true);
    startTransition(async () => {
      setOptimisticName(newName);
      try {
        const savedName = await mockUpdateProjectName(newName);
        setProjectName(savedName);
      } catch (error) {
        showBoundary(error);
      }
      // finally {
      //   // setIsUpdating(false);
      // }
    })

  };

  return (
    <div>
      <h3 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
        Project: <span style={{ color: '#0284c7' }}>{optimisticName}</span>
        {isUpdating && (
          <span style={{ fontSize: '0.75rem', marginLeft: 8, color: '#f59e0b', background: '#fef3c7', padding: '0.2rem 0.5rem', borderRadius: 4 }}>
            ⏳ Saving to cloud...
          </span>
        )}
      </h3>
      <p style={{ color: '#64748b', fontSize: '0.88rem', margin: '0 0 1rem 0' }}>
        Demonstrates <code>useOptimistic</code>: UI updates immediately while the async mutation runs in the background.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          name="name"
          placeholder="New Project Title..."
          defaultValue=""
          style={{ padding: '0.45rem 0.75rem', borderRadius: 6, border: '1px solid #cbd5e1', flex: 1, maxWidth: 320 }}
        />
        <button
          type="submit"
          disabled={isUpdating}
          style={{ padding: '0.45rem 1rem', background: '#0284c7', color: '#fff', border: 'none', borderRadius: 6, cursor: isUpdating ? 'not-allowed' : 'pointer' }}
        >
          {isUpdating ? 'Updating...' : 'Update Name'}
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// 🎯 YOUR TASK 4: Tab 2 - Team Directory & useDeferredValue
// ============================================================================
export function TeamDirectoryTab() {
  const [query, setQuery] = useState('');

  // TODO: Use useDeferredValue(query) to defer filtering the 1,200 member list!
  // Hint: const deferredQuery = useDeferredValue(query);
  const deferredQuery = useDeferredValue(query);

  const filtered = mockTeamMembers.filter(
    (member) =>
      member.name.toLowerCase().includes(deferredQuery.toLowerCase()) ||
      member.role.toLowerCase().includes(deferredQuery.toLowerCase())
  );

  const isStale = query !== deferredQuery;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div>
          <h3 style={{ margin: 0, color: '#1e293b' }}>Team Member Directory</h3>
          <small style={{ color: '#64748b' }}>
            Filtering {mockTeamMembers.length} records. Demonstrates <code>useDeferredValue</code>.
          </small>
        </div>
        {isStale && (
          <span style={{ fontSize: '0.8rem', color: '#6366f1', background: '#e0e7ff', padding: '0.2rem 0.6rem', borderRadius: 12, fontWeight: 600 }}>
            ⚡ Catching up...
          </span>
        )}
      </div>

      <input
        type="text"
        placeholder="Search by name or role (type fast!)..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: 6, border: '1px solid #cbd5e1', marginBottom: '1rem', boxSizing: 'border-box' }}
      />

      <div
        style={{
          maxHeight: 220,
          overflowY: 'auto',
          border: '1px solid #e2e8f0',
          borderRadius: 6,
          opacity: isStale ? 0.6 : 1,
          transition: 'opacity 0.15s ease',
        }}
      >
        {filtered.slice(0, 30).map((m) => (
          <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0.75rem', borderBottom: '1px solid #f1f5f9', fontSize: '0.85rem' }}>
            <strong>{m.name}</strong>
            <span style={{ color: '#64748b' }}>{m.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 🎯 YOUR TASK 5: Tab 3 - Async Analytics Resource (Suspense)
// ============================================================================
export function AnalyticsResourceTab() {
  // Uses React 19 use(promise) - Suspends component!
  const data = use(getAnalyticsData('analytics-2026'));

  return (
    <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 8 }}>
      <h3 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>📊 Q4 Financial & System Analytics</h3>
      <p style={{ margin: '0 0 1rem 0', color: '#64748b', fontSize: '0.88rem' }}>
        Loaded via React 19 <code>use(promise)</code>. Switched with <code>startTransition</code> to prevent tearing down the outer Tabs shell!
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
        <div style={{ background: '#ffffff', padding: '0.75rem', borderRadius: 6, border: '1px solid #cbd5e1' }}>
          <small style={{ color: '#64748b' }}>Gross Revenue</small>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#16a34a' }}>{data.revenue}</div>
        </div>
        <div style={{ background: '#ffffff', padding: '0.75rem', borderRadius: 6, border: '1px solid #cbd5e1' }}>
          <small style={{ color: '#64748b' }}>Active Visitors</small>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0284c7' }}>{data.visitors.toLocaleString()}</div>
        </div>
        <div style={{ background: '#ffffff', padding: '0.75rem', borderRadius: 6, border: '1px solid #cbd5e1' }}>
          <small style={{ color: '#64748b' }}>Service Uptime</small>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#7c3aed' }}>{data.uptime}</div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 🎯 YOUR TASK 6: Tab 4 - Faulty Component (ErrorBoundary)
// ============================================================================
export function CrashTriggerTab() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('💥 Simulated Fatal Error: Payment gateway handshake failed in CrashTriggerTab.');
  }

  return (
    <div>
      <h3 style={{ margin: '0 0 0.5rem 0', color: '#991b1b' }}>⚠️ Fault Isolation Test</h3>
      <p style={{ color: '#64748b', fontSize: '0.88rem', margin: '0 0 1rem 0' }}>
        Click the button below to throw a render-phase runtime exception. Your <code>ErrorBoundary</code> should catch it without crashing the rest of the app.
      </p>
      <button
        onClick={() => setShouldCrash(true)}
        style={{ padding: '0.5rem 1rem', background: '#dc2626', color: '#ffffff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}
      >
        💣 Trigger Runtime Crash
      </button>
    </div>
  );
}

// ============================================================================
// 🖥️ MAIN EXERCISE CONTAINER: Assembled Playground
// ============================================================================
export function Problem() {
  return (
    <div style={{ maxWidth: 740, margin: '1rem auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.4rem 0', color: '#0f172a' }}>
          🏆 Senior Tabs Mastery Lab (From Scratch)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.92rem' }}>
          Test your implementation of <code>Children.map</code>, <code>cloneElement</code>, <code>useTransition</code>, <code>Suspense</code>, <code>useOptimistic</code>, <code>useDeferredValue</code>, and <code>ErrorBoundary</code>.
        </p>
      </div>

      <ErrorBoundary
        FallbackComponent={({ error, resetErrorBoundary }) => (
          <div style={{ padding: '1.5rem', background: '#fef2f2', border: '1px solid #f87171', borderRadius: 8 }}>
            <h3 style={{ color: '#991b1b', margin: '0 0 0.5rem 0' }}>🛡️ Error Caught by Parent Boundary</h3>
            <p style={{ color: '#b91c1c', fontSize: '0.9rem', margin: '0 0 1rem 0' }}>{error?.message}</p>
            <button
              onClick={resetErrorBoundary}
              style={{ padding: '0.4rem 0.9rem', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
            >
              🔄 Reset Tab State
            </button>
          </div>
        )}
        resetKeys={[]}
        onReset={() => console.log('reset')}
      >
        <Suspense
          fallback={
            <div style={{ padding: '2rem', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '2px dashed #cbd5e1' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>⏳</div>
              <strong style={{ color: '#475569' }}>Loading Workspace Shell via Suspense...</strong>
            </div>
          }
        >
          <Tabs defaultTab={0}>
            <Tab name="1. Settings (Optimistic)">
              <ProjectSettingsTab />
            </Tab>

            <Tab name="2. Team (Deferred Value)">
              <TeamDirectoryTab />
            </Tab>

            <Tab name="3. Analytics (Suspense)">
              <AnalyticsResourceTab />
            </Tab>

            <Tab name="4. Resilience (Error Boundary)">
              <CrashTriggerTab />
            </Tab>
          </Tabs>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
