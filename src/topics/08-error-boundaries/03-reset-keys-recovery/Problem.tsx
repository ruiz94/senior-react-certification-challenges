import { Component, useState, type ReactNode } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 8.3: RESET KEYS & DECLARATIVE BOUNDARY RECOVERY
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are testing a multi-tenant Cloud Workspace Viewer.
 * Users switch between projects using the navigation tabs:
 * - 📁 Project Alpha (Healthy)
 * - 💥 Project Beta (Corrupted Configuration — Crashes on render)
 * - 📁 Project Gamma (Healthy)
 * 
 * Try it in the preview:
 * 1. Click "Project Beta (Corrupted)".
 *    - The component crashes and the Error Boundary renders the fallback screen.
 * 2. Now click "Project Gamma (Healthy)".
 *    - LOOK AT THE SCREEN:
 *      The UI is PERMANENTLY STUCK on the "Project Beta Crashed" fallback!
 *      Even though you selected a completely valid project, the Error Boundary
 *      never clears its `hasError: true` state!
 * 
 * ⚠️ THE MISSING RESET KEYS TRAP (Exam Classic):
 * In SPA routing and entity navigation, when a child throws, the Error Boundary
 * sets internal state `{ hasError: true }`.
 * When navigation changes (e.g. route, tab, entity ID), React re-renders the
 * boundary with new children. But because `this.state.hasError` is STILL `true`,
 * the boundary continues to return the fallback UI!
 * 
 * Production boundaries (like `react-error-boundary`) solve this with `resetKeys`:
 * whenever any value in the `resetKeys` array changes, the boundary automatically
 * resets its error state and attempts to render the new child!
 * 
 * 🎯 YOUR MISSION:
 * 1. Implement `componentDidUpdate` in `DeclarativeErrorBoundary`:
 *    - Compare `prevProps.resetKeys` with `this.props.resetKeys`.
 *    - If `this.state.hasError` is true and any key in the array has changed:
 *      - Reset state: `{ hasError: false, error: null }`.
 *      - Call `this.props.onReset?.()`.
 * 
 * 2. Supply `resetKeys`:
 *    - Pass `resetKeys={[selectedProjectId]}` to `<DeclarativeErrorBoundary>`.
 * 
 * 3. Verify:
 *    - Switching to "Project Beta" triggers the fallback.
 *    - Switching immediately to "Project Gamma" or "Project Alpha" automatically
 *      recovers and renders the healthy project workspace without a page refresh!
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 🔴 BROKEN DECLARATIVE ERROR BOUNDARY (Missing resetKeys detection)
// ============================================================================

interface DeclarativeErrorBoundaryProps {
  fallback: (error: Error, reset: () => void) => ReactNode;
  resetKeys?: unknown[];
  onReset?: () => void;
  children: ReactNode;
}

interface DeclarativeErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class DeclarativeErrorBoundary extends Component<
  DeclarativeErrorBoundaryProps,
  DeclarativeErrorBoundaryState
> {
  state: DeclarativeErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): DeclarativeErrorBoundaryState {
    return { hasError: true, error };
  }

  // 🔴 BUG: Missing resetKeys comparison in componentDidUpdate!
  // When props change (e.g. resetKeys changed from ['beta'] to ['gamma']),
  // the boundary must compare prevProps.resetKeys vs this.props.resetKeys
  // and reset its error state if any key changed!
  componentDidUpdate(prevProps: DeclarativeErrorBoundaryProps) {
    // ⚠️ TODO: Implement resetKeys comparison here!
    if (this.state.hasError && !Object.is(prevProps.resetKeys, this.props.resetKeys)) {
      this.reset()
    }
    void prevProps;
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return this.props.fallback(this.state.error, this.reset);
    }
    return this.props.children;
  }
}

// ============================================================================
// Workspace Viewer Component (Child)
// ============================================================================

interface Project {
  id: string;
  name: string;
  region: string;
  servers: number;
  corruptConfig?: boolean;
}

const PROJECTS: Record<string, Project> = {
  alpha: {
    id: 'alpha',
    name: 'Project Alpha (Production Core)',
    region: 'us-east-1',
    servers: 12,
  },
  beta: {
    id: 'beta',
    name: 'Project Beta (Corrupted Testbed)',
    region: 'eu-west-1',
    servers: 0,
    corruptConfig: true,
  },
  gamma: {
    id: 'gamma',
    name: 'Project Gamma (Staging Cluster)',
    region: 'ap-southeast-1',
    servers: 6,
  },
};

function ProjectWorkspaceViewer({ projectId }: { projectId: string }) {
  const project = PROJECTS[projectId];

  if (!project) {
    throw new Error(`ProjectNotFoundException: Project with ID "${projectId}" does not exist.`);
  }

  if (project.corruptConfig) {
    throw new Error(
      `CorruptConfigException: Project "${project.name}" contains invalid YAML schema in manifest at /etc/cluster.yaml: syntax error on line 42.`
    );
  }

  return (
    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h4 style={{ margin: 0, color: '#0f172a' }}>🏢 {project.name}</h4>
        <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', background: '#dcfce7', color: '#166534', borderRadius: '4px', fontWeight: 600 }}>
          ACTIVE WORKSPACE
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', fontSize: '0.85rem' }}>
        <div style={{ background: '#fff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Project ID</div>
          <div style={{ fontWeight: 600, fontFamily: 'monospace', marginTop: '0.2rem' }}>{project.id}</div>
        </div>
        <div style={{ background: '#fff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Primary Region</div>
          <div style={{ fontWeight: 600, marginTop: '0.2rem' }}>{project.region}</div>
        </div>
        <div style={{ background: '#fff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Live Nodes</div>
          <div style={{ fontWeight: 600, marginTop: '0.2rem' }}>{project.servers} active instances</div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Interactive Playground Harness
// ============================================================================

export function Problem() {
  const [selectedProjectId, setSelectedProjectId] = useState<'alpha' | 'beta' | 'gamma'>('alpha');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Navigation Switcher Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', background: '#f1f5f9', padding: '0.5rem', borderRadius: '8px' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, alignSelf: 'center', marginRight: '0.5rem', color: '#475569' }}>
          Switch Workspace:
        </span>
        <button
          onClick={() => setSelectedProjectId('alpha')}
          style={{
            padding: '0.4rem 0.8rem',
            borderRadius: '6px',
            border: 'none',
            background: selectedProjectId === 'alpha' ? '#2563eb' : '#fff',
            color: selectedProjectId === 'alpha' ? '#fff' : '#1e293b',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          📁 Alpha (Healthy)
        </button>
        <button
          onClick={() => setSelectedProjectId('beta')}
          style={{
            padding: '0.4rem 0.8rem',
            borderRadius: '6px',
            border: 'none',
            background: selectedProjectId === 'beta' ? '#ef4444' : '#fff',
            color: selectedProjectId === 'beta' ? '#fff' : '#b91c1c',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          💥 Beta (Crashes on Render)
        </button>
        <button
          onClick={() => setSelectedProjectId('gamma')}
          style={{
            padding: '0.4rem 0.8rem',
            borderRadius: '6px',
            border: 'none',
            background: selectedProjectId === 'gamma' ? '#10b981' : '#fff',
            color: selectedProjectId === 'gamma' ? '#fff' : '#15803d',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          📁 Gamma (Healthy)
        </button>
      </div>

      {/* Error Boundary Zone */}
      <div style={{ border: '2px dashed #94a3b8', padding: '1rem', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Protected Subtree (&lt;DeclarativeErrorBoundary&gt;)
          </span>
          <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#64748b' }}>
            Current Project: <strong>{selectedProjectId}</strong>
          </span>
        </div>

        {/* 🔴 BUG: resetKeys prop is missing or not processed in DeclarativeErrorBoundary! */}
        <DeclarativeErrorBoundary
          resetKeys={[selectedProjectId]}
          fallback={(error, reset) => (
            <div style={{ padding: '1.25rem', background: '#fef2f2', border: '1px solid #fecdd3', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>🚨</span>
                <h4 style={{ margin: 0, color: '#991b1b' }}>Workspace Crash Intercepted</h4>
              </div>
              <p style={{ margin: '0 0 1rem 0', color: '#b91c1c', fontSize: '0.85rem', lineHeight: 1.5 }}>
                {error.message}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={reset}
                  style={{
                    padding: '0.4rem 0.9rem',
                    background: '#b91c1c',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  🔄 Manual Retry
                </button>
              </div>
            </div>
          )}
        >
          <ProjectWorkspaceViewer projectId={selectedProjectId} />
        </DeclarativeErrorBoundary>
      </div>
    </div>
  );
}
