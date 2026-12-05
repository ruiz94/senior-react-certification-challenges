import { useState, useEffect } from 'react';
import './App.css';

// Chapter 1 imports
import { Problem as Problem1_1 } from './topics/01-concurrent-and-suspense/01-janky-input/Problem';
import {
  SolutionDeferredValue,
  SolutionTransition,
} from './topics/01-concurrent-and-suspense/01-janky-input/Solution';
import { Problem as Problem1_2 } from './topics/01-concurrent-and-suspense/02-uncached-use-promise/Problem';
import { Solution as Solution1_2 } from './topics/01-concurrent-and-suspense/02-uncached-use-promise/Solution';
import { Problem as Problem1_3 } from './topics/01-concurrent-and-suspense/03-tab-transitions/Problem';
import { Solution as Solution1_3 } from './topics/01-concurrent-and-suspense/03-tab-transitions/Solution';

// Chapter 2 imports
import { Problem as Problem2_1 } from './topics/02-rendering-optimization/01-zero-memo-composition/Problem';
import { Solution as Solution2_1 } from './topics/02-rendering-optimization/01-zero-memo-composition/Solution';
import { Problem as Problem2_2 } from './topics/02-rendering-optimization/02-are-props-equal-trap/Problem';
import { Solution as Solution2_2 } from './topics/02-rendering-optimization/02-are-props-equal-trap/Solution';
import { Problem as Problem2_3 } from './topics/02-rendering-optimization/03-react-compiler-bailouts/Problem';
import { Solution as Solution2_3 } from './topics/02-rendering-optimization/03-react-compiler-bailouts/Solution';

// Chapter 3 imports
import { Problem as Problem3_1 } from './topics/03-component-composition/01-compound-component-context/Problem';
import { Solution as Solution3_1 } from './topics/03-component-composition/01-compound-component-context/Solution';
import { Problem as Problem3_2 } from './topics/03-component-composition/02-hoc-ref-and-statics/Problem';
import { Solution as Solution3_2 } from './topics/03-component-composition/02-hoc-ref-and-statics/Solution';
import { Problem as Problem3_3 } from './topics/03-component-composition/03-children-internals-render-props/Problem';
import { Solution as Solution3_3 } from './topics/03-component-composition/03-children-internals-render-props/Solution';
import { ExamTabsDemo } from './topics/03-component-composition/04-exam-tabs-solution/Demo';
import { Problem as Problem3_5 } from './topics/03-component-composition/05-senior-tabs-mastery/Problem';
import { Problem as ProblemCarousel } from './topics/03-component-composition/06-children-challenge/01-carousel/Problem';
import { Problem as ProblemAccordion } from './topics/03-component-composition/06-children-challenge/02-accordion/Problem';
import { Problem as ProblemTimeline } from './topics/03-component-composition/06-children-challenge/03-timeline/Problem';
import { Problem as Problem3_9 } from './topics/03-component-composition/07-performance-composition-hub/Problem';
import { Problem as Problem3_10 } from './topics/03-component-composition/08-incident-command-center/Problem';

// Chapter 4 imports
import { Problem as Problem4_1 } from './topics/04-state-architecture/01-dual-context-decoupling/Problem';
import { Solution as Solution4_1 } from './topics/04-state-architecture/01-dual-context-decoupling/Solution';
import { Problem as Problem4_2 } from './topics/04-state-architecture/02-reducer-purity-mutation/Problem';
import { Solution as Solution4_2 } from './topics/04-state-architecture/02-reducer-purity-mutation/Solution';
import { Problem as Problem4_3 } from './topics/04-state-architecture/03-action-granularity-invariants/Problem';
import { Solution as Solution4_3 } from './topics/04-state-architecture/03-action-granularity-invariants/Solution';

// Chapter 5 imports
import { Problem as Problem5_1 } from './topics/05-advanced-hooks/01-sync-external-store-trap/Problem';
import { Solution as Solution5_1 } from './topics/05-advanced-hooks/01-sync-external-store-trap/Solution';
import { Problem as Problem5_2 } from './topics/05-advanced-hooks/02-layout-effect-flicker/Problem';
import { Solution as Solution5_2 } from './topics/05-advanced-hooks/02-layout-effect-flicker/Solution';
import { Problem as Problem5_3 } from './topics/05-advanced-hooks/03-use-id-accessibility-keys/Problem';
import { Solution as Solution5_3 } from './topics/05-advanced-hooks/03-use-id-accessibility-keys/Solution';

// Chapter 6 imports
import { Problem as Problem6_1 } from './topics/06-form-architecture/01-react19-actions-form-status/Problem';
import { Solution as Solution6_1 } from './topics/06-form-architecture/01-react19-actions-form-status/Solution';
import { Problem as Problem6_2 } from './topics/06-form-architecture/02-controlled-vs-uncontrolled/Problem';
import { Solution as Solution6_2 } from './topics/06-form-architecture/02-controlled-vs-uncontrolled/Solution';
import { Problem as Problem6_3 } from './topics/06-form-architecture/03-zod-schema-validation/Problem';
import { Solution as Solution6_3 } from './topics/06-form-architecture/03-zod-schema-validation/Solution';

// Chapter 8 imports
import { Problem as Problem8_1 } from './topics/08-error-boundaries/01-class-boundary-lifecycle/Problem';
import { Solution as Solution8_1 } from './topics/08-error-boundaries/01-class-boundary-lifecycle/Solution';
import { Problem as Problem8_2 } from './topics/08-error-boundaries/02-async-event-error-bridge/Problem';
import { Solution as Solution8_2 } from './topics/08-error-boundaries/02-async-event-error-bridge/Solution';
import { Problem as Problem8_3 } from './topics/08-error-boundaries/03-reset-keys-recovery/Problem';
import { Solution as Solution8_3 } from './topics/08-error-boundaries/03-reset-keys-recovery/Solution';

// Chapter 9 imports (Exam Simulation)
import { Problem as Problem9_1 } from './topics/09-exam-simulation/01-exam-tabs-suspense/Problem';

type ViewMode1_1 = 'problem' | 'solution-deferred' | 'solution-transition';
type ViewMode = 'problem' | 'solution';

export default function App() {
  const [activeChapter, setActiveChapter] = useState<1 | 2 | 3 | 4 | 5 | 6 | 8 | 9>(9);
  const [activeChallenge1, setActiveChallenge1] = useState<'1.1' | '1.2' | '1.3'>('1.3');
  const [activeChallenge2, setActiveChallenge2] = useState<'2.1' | '2.2' | '2.3'>('2.3');
  const [activeChallenge3, setActiveChallenge3] = useState<'3.1' | '3.2' | '3.3' | '3.4' | '3.5' | '3.6' | '3.7' | '3.8' | '3.9' | '3.10'>('3.10');
  const [activeChallenge4, setActiveChallenge4] = useState<'4.1' | '4.2' | '4.3'>('4.1');
  const [activeChallenge5, setActiveChallenge5] = useState<'5.1' | '5.2' | '5.3'>('5.1');
  const [activeChallenge6, setActiveChallenge6] = useState<'6.1' | '6.2' | '6.3'>('6.1');
  const [activeChallenge8, setActiveChallenge8] = useState<'8.1' | '8.2' | '8.3'>('8.1');
  const [activeChallenge9, setActiveChallenge9] = useState<'9.1'>('9.1');

  const [viewMode1_1, setViewMode1_1] = useState<ViewMode1_1>('problem');
  const [viewMode1_2, setViewMode1_2] = useState<ViewMode>('problem');
  const [viewMode1_3, setViewMode1_3] = useState<ViewMode>('problem');
  const [viewMode2_1, setViewMode2_1] = useState<ViewMode>('problem');
  const [viewMode2_2, setViewMode2_2] = useState<ViewMode>('problem');
  const [viewMode2_3, setViewMode2_3] = useState<ViewMode>('problem');
  const [viewMode3_1, setViewMode3_1] = useState<ViewMode>('problem');
  const [viewMode3_2, setViewMode3_2] = useState<ViewMode>('problem');
  const [viewMode3_3, setViewMode3_3] = useState<ViewMode>('problem');
  const [viewMode4_1, setViewMode4_1] = useState<ViewMode>('problem');
  const [viewMode4_2, setViewMode4_2] = useState<ViewMode>('problem');
  const [viewMode4_3, setViewMode4_3] = useState<ViewMode>('problem');
  const [viewMode5_1, setViewMode5_1] = useState<ViewMode>('problem');
  const [viewMode5_2, setViewMode5_2] = useState<ViewMode>('problem');
  const [viewMode5_3, setViewMode5_3] = useState<ViewMode>('problem');
  const [viewMode6_1, setViewMode6_1] = useState<ViewMode>('problem');
  const [viewMode6_2, setViewMode6_2] = useState<ViewMode>('problem');
  const [viewMode6_3, setViewMode6_3] = useState<ViewMode>('problem');
  const [viewMode8_1, setViewMode8_1] = useState<ViewMode>('problem');
  const [viewMode8_2, setViewMode8_2] = useState<ViewMode>('problem');
  const [viewMode8_3, setViewMode8_3] = useState<ViewMode>('problem');

  const [fps, setFps] = useState(60);

  // Main-thread responsiveness monitor
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animId: number;

    const measure = (now: number) => {
      frameCount++;
      if (now - lastTime >= 500) {
        const currentFps = Math.round((frameCount * 1000) / (now - lastTime));
        setFps(Math.min(60, currentFps));
        frameCount = 0;
        lastTime = now;
      }
      animId = requestAnimationFrame(measure);
    };

    animId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="app-container">
      {/* Top Header */}
      <header className="hub-header">
        <div className="hub-brand">
          <h1>⚡ Senior React Certification Lab</h1>
          <div className="subtitle">
            Hands-on Bug Fixing, Concurrency & Architecture (React 19)
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Chapter:</span>
            <button
              className={`nav-tab ${activeChapter === 1 ? 'active' : ''}`}
              onClick={() => setActiveChapter(1)}
            >
              1. Concurrent & Suspense
            </button>
            <button
              className={`nav-tab ${activeChapter === 2 ? 'active' : ''}`}
              onClick={() => setActiveChapter(2)}
            >
              2. Rendering & Compiler
            </button>
            <button
              className={`nav-tab ${activeChapter === 3 ? 'active' : ''}`}
              onClick={() => setActiveChapter(3)}
            >
              3. Composition & Patterns
            </button>
            <button
              className={`nav-tab ${activeChapter === 4 ? 'active' : ''}`}
              onClick={() => setActiveChapter(4)}
            >
              4. Reducer & Context
            </button>
            <button
              className={`nav-tab ${activeChapter === 5 ? 'active' : ''}`}
              onClick={() => setActiveChapter(5)}
            >
              5. Advanced & Server Hooks
            </button>
            <button
              className={`nav-tab ${activeChapter === 6 ? 'active' : ''}`}
              onClick={() => setActiveChapter(6)}
            >
              6. Forms & Validation
            </button>
            <button
              className={`nav-tab ${activeChapter === 8 ? 'active' : ''}`}
              onClick={() => setActiveChapter(8)}
            >
              8. Error Boundaries & Fault Tolerance
            </button>
            <button
              className={`nav-tab ${activeChapter === 9 ? 'active' : ''}`}
              onClick={() => setActiveChapter(9)}
            >
              🎓 9. Exam Simulation
            </button>
          </div>

          <div
            style={{
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <span>Thread Health:</span>
            <strong
              style={{
                color: fps > 45 ? '#10b981' : fps > 25 ? '#f59e0b' : '#ef4444',
                fontFamily: 'monospace',
              }}
            >
              {fps} FPS
            </strong>
          </div>
        </div>
      </header>

      {/* Challenge Navigation Bar */}
      <div className="topic-selector-bar">
        <span className="topic-badge">Chapter {activeChapter}</span>
        <strong style={{ color: 'var(--text-h)', fontSize: '0.95rem' }}>
          {activeChapter === 1 && 'Concurrent React & Suspense'}
          {activeChapter === 2 && 'Rendering Optimization & React Compiler'}
          {activeChapter === 3 && 'Component Composition & Design Patterns'}
          {activeChapter === 4 && 'State Architecture with Reducer & Context'}
          {activeChapter === 5 && 'Advanced & Server-Rendering Hooks'}
          {activeChapter === 6 && 'Form Architecture & Schema Validation'}
          {activeChapter === 8 && 'Error Boundaries & Fault Tolerance'}
          {activeChapter === 9 && 'Official Certification Exam Simulation'}
        </strong>

        <div className="challenge-nav" style={{ marginLeft: 'auto' }}>
          {activeChapter === 1 && (
            <>
              <button
                className={`nav-tab ${activeChallenge1 === '1.1' ? 'active' : ''}`}
                onClick={() => setActiveChallenge1('1.1')}
              >
                1.1 Janky Input
              </button>
              <button
                className={`nav-tab ${activeChallenge1 === '1.2' ? 'active' : ''}`}
                onClick={() => setActiveChallenge1('1.2')}
              >
                1.2 Uncached `use()` Loop
              </button>
              <button
                className={`nav-tab ${activeChallenge1 === '1.3' ? 'active' : ''}`}
                onClick={() => setActiveChallenge1('1.3')}
              >
                1.3 Tab Transitions
              </button>
            </>
          )}

          {activeChapter === 2 && (
            <>
              <button
                className={`nav-tab ${activeChallenge2 === '2.1' ? 'active' : ''}`}
                onClick={() => setActiveChallenge2('2.1')}
              >
                2.1 Zero-Memo Composition
              </button>
              <button
                className={`nav-tab ${activeChallenge2 === '2.2' ? 'active' : ''}`}
                onClick={() => setActiveChallenge2('2.2')}
              >
                2.2 arePropsEqual Trap
              </button>
              <button
                className={`nav-tab ${activeChallenge2 === '2.3' ? 'active' : ''}`}
                onClick={() => setActiveChallenge2('2.3')}
              >
                2.3 React Compiler Bailouts
              </button>
            </>
          )}

          {activeChapter === 3 && (
            <>
              <button
                className={`nav-tab ${activeChallenge3 === '3.1' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.1')}
              >
                3.1 Compound Context
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.2' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.2')}
              >
                3.2 HOC Statics & Refs
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.3' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.3')}
              >
                3.3 Children & Render Props
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.4' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.4')}
              >
                ⭐ 3.4 Exam Reference
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.5' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.5')}
              >
                🔥 3.5 Senior Tabs Lab
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.6' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.6')}
              >
                🎠 3.6 Reto: Carousel
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.7' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.7')}
              >
                🪗 3.7 Reto: Accordion
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.8' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.8')}
              >
                ⏱️ 3.8 Reto: Timeline
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.9' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.9')}
              >
                🔥 3.9 Performance Lab
              </button>
              <button
                className={`nav-tab ${activeChallenge3 === '3.10' ? 'active' : ''}`}
                onClick={() => setActiveChallenge3('3.10')}
              >
                🚨 3.10 Command Center
              </button>
            </>
          )}

          {activeChapter === 4 && (
            <>
              <button
                className={`nav-tab ${activeChallenge4 === '4.1' ? 'active' : ''}`}
                onClick={() => setActiveChallenge4('4.1')}
              >
                4.1 Dual-Context Decoupling
              </button>
              <button
                className={`nav-tab ${activeChallenge4 === '4.2' ? 'active' : ''}`}
                onClick={() => setActiveChallenge4('4.2')}
              >
                4.2 Reducer Purity & Mutation
              </button>
              <button
                className={`nav-tab ${activeChallenge4 === '4.3' ? 'active' : ''}`}
                onClick={() => setActiveChallenge4('4.3')}
              >
                4.3 Action Granularity
              </button>
            </>
          )}

          {activeChapter === 5 && (
            <>
              <button
                className={`nav-tab ${activeChallenge5 === '5.1' ? 'active' : ''}`}
                onClick={() => setActiveChallenge5('5.1')}
              >
                5.1 useSyncExternalStore
              </button>
              <button
                className={`nav-tab ${activeChallenge5 === '5.2' ? 'active' : ''}`}
                onClick={() => setActiveChallenge5('5.2')}
              >
                5.2 useLayoutEffect Flicker
              </button>
              <button
                className={`nav-tab ${activeChallenge5 === '5.3' ? 'active' : ''}`}
                onClick={() => setActiveChallenge5('5.3')}
              >
                5.3 useId & List Keys
              </button>
            </>
          )}

          {activeChapter === 6 && (
            <>
              <button
                className={`nav-tab ${activeChallenge6 === '6.1' ? 'active' : ''}`}
                onClick={() => setActiveChallenge6('6.1')}
              >
                6.1 React 19 Actions
              </button>
              <button
                className={`nav-tab ${activeChallenge6 === '6.2' ? 'active' : ''}`}
                onClick={() => setActiveChallenge6('6.2')}
              >
                6.2 Uncontrolled Refs
              </button>
              <button
                className={`nav-tab ${activeChallenge6 === '6.3' ? 'active' : ''}`}
                onClick={() => setActiveChallenge6('6.3')}
              >
                6.3 Zod Validation
              </button>
            </>
          )}

          {activeChapter === 8 && (
            <>
              <button
                className={`nav-tab ${activeChallenge8 === '8.1' ? 'active' : ''}`}
                onClick={() => setActiveChallenge8('8.1')}
              >
                8.1 Class Lifecycle & Purity
              </button>
              <button
                className={`nav-tab ${activeChallenge8 === '8.2' ? 'active' : ''}`}
                onClick={() => setActiveChallenge8('8.2')}
              >
                8.2 Async Error Bridge
              </button>
              <button
                className={`nav-tab ${activeChallenge8 === '8.3' ? 'active' : ''}`}
                onClick={() => setActiveChallenge8('8.3')}
              >
                8.3 Reset Keys Recovery
              </button>
            </>
          )}

          {activeChapter === 9 && (
            <>
              <button
                className={`nav-tab ${activeChallenge9 === '9.1' ? 'active' : ''}`}
                onClick={() => setActiveChallenge9('9.1')}
              >
                🎓 9.1 Exam: Tabs & Suspense
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Hub Body */}
      <main className="hub-main">
        {/* Left Sidebar: Instructions & Criteria */}
        <aside className="hub-sidebar">
          {activeChapter === 1 && activeChallenge1 === '1.1' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 1.1 Objective</h3>
                <p>
                  Type rapidly into the search input. Notice how keystrokes stutter
                  and cursor freezes because React blocks rendering 300 employee cards synchronously.
                </p>
              </div>
              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Instant 60 FPS input responsiveness.</li>
                  <li>Use <code>useDeferredValue</code> or <code>useTransition</code>.</li>
                  <li>Dim list or show badge while background work computes.</li>
                </ul>
              </div>
            </>
          )}

          {activeChapter === 1 && activeChallenge1 === '1.2' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 1.2 Objective</h3>
                <p>
                  Calling <code>use(fetchUserData(userId))</code> inline creates a new Promise on
                  every render pass, causing an infinite loop.
                </p>
              </div>
              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Implement stable Promise cache layer.</li>
                  <li>Exactly 1 network request per resource.</li>
                  <li>Conditional <code>use()</code> for permissions.</li>
                </ul>
              </div>
            </>
          )}

          {activeChapter === 1 && activeChallenge1 === '1.3' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 1.3 Objective</h3>
                <p>
                  Click between tabs. Notice the entire screen is torn down and replaced with a
                  full-screen fallback for 1 second.
                </p>
              </div>
              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Wrap tab switching in <code>startTransition</code>.</li>
                  <li>Keep current tab visible & interactive during navigation.</li>
                  <li>Add hover preloading with <code>onMouseEnter</code>.</li>
                </ul>
              </div>
            </>
          )}

          {activeChapter === 2 && activeChallenge2 === '2.1' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 2.1 Objective</h3>
                <p>
                  Move the zoom slider or click the theme color buttons. Notice that the
                  <strong> Expensive Analytics Tree</strong> re-renders synchronously on every
                  single touch!
                </p>
              </div>

              <div className="sidebar-card" style={{ border: '2px solid #ef4444', background: '#fff1f2' }}>
                <h3 style={{ color: '#b91c1c' }}>🛑 Senior Interview Constraint</h3>
                <p style={{ color: '#7f1d1d', fontWeight: 600 }}>
                  You must eliminate all re-renders of the Expensive Analytics Tree with:
                </p>
                <ul style={{ color: '#991b1b', marginTop: '0.4rem' }}>
                  <li>❌ ZERO <code>useMemo()</code></li>
                  <li>❌ ZERO <code>useCallback()</code></li>
                  <li>❌ ZERO <code>React.memo()</code></li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>
                    <strong>Move State Down:</strong> Isolate the zoom slider into its own child component.
                  </li>
                  <li>
                    <strong>Lift Content Up / Children:</strong> Pass the expensive tree as <code>children</code> into
                    the theme container so React skips reconciling it.
                  </li>
                  <li>
                    <strong>Verify:</strong> Dragging the slider must leave the Tree Render Count at <strong>1</strong>!
                  </li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/02-rendering-optimization/01-zero-memo-composition/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 2 && activeChallenge2 === '2.2' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 2.2 Objective</h3>
                <p>
                  Click <strong>Update BTC Price</strong>. Notice the two bugs:
                </p>
                <ul style={{ marginTop: '0.5rem' }}>
                  <li><strong>Price Freezes:</strong> The BTC price in the DOM never changes!</li>
                  <li><strong>Cascading Renders:</strong> All other rows (ETH, SOL) keep re-rendering!</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>
                    <strong>Fix Inverted Logic:</strong> Return <code>true</code> in <code>arePropsEqual</code> only
                    when props are identical (skip render). Return <code>false</code> when data changed.
                  </li>
                  <li>
                    <strong>Instant Price Updates:</strong> Clicking "Update BTC Price" must immediately update
                    BTC in the DOM.
                  </li>
                  <li>
                    <strong>Isolate Renders:</strong> Only the updated row should re-render; all others stay at
                    <strong> Renders: 1</strong>.
                  </li>
                  <li>
                    <strong>Stabilize Callbacks:</strong> Use a functional updater with <code>useCallback(..., [])</code>.
                  </li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/02-rendering-optimization/02-are-props-equal-trap/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Remember: <code>React.memo(Component, arePropsEqual)</code> is the exact opposite of
                  <code>shouldComponentUpdate</code>!
                  <br /><br />
                  <code>arePropsEqual</code>: <code>true</code> = skip render, <code>false</code> = re-render.
                </p>
              </div>
            </>
          )}

          {activeChapter === 2 && activeChallenge2 === '2.3' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 2.3 Objective</h3>
                <p>
                  The Shopping Cart fails with React Compiler due to Rules of React violations:
                  global mutable variables read/written during render, and side effects in render.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Render pure and safe for React Compiler memoization.</li>
                  <li>Use <code>useMemo</code> for derived totals.</li>
                  <li>Move all side effects (logging) into <code>useEffect</code>.</li>
                  <li>Add <code>// @compiler memo</code> directive.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/02-rendering-optimization/03-react-compiler-bailouts/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.1' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 3.1 Objective</h3>
                <p>
                  A legacy <code>&lt;Tabs&gt;</code> component relies on <code>React.Children.map</code> and <code>React.cloneElement</code>.
                </p>
                <ul style={{ marginTop: '0.5rem' }}>
                  <li>
                    <strong>Nesting Failure:</strong> "Billing & Plans" is wrapped in a <code>&lt;div&gt;</code> layout container, so props never reach the tab!
                  </li>
                  <li>
                    <strong>Prop Collision:</strong> Custom <code>onClick</code> on "Security" is dropped, never incrementing the audit log.
                  </li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>
                    <strong>Context API:</strong> Refactor <code>&lt;Tabs&gt;</code> to use <code>createContext</code> and a Provider.
                  </li>
                  <li>
                    <strong>Invariant Guard:</strong> Create <code>useTabsContext()</code> that throws an error when used outside <code>&lt;Tabs&gt;</code>.
                  </li>
                  <li>
                    <strong>Deep Nesting:</strong> Arbitrarily nested tabs (inside styled wrappers) must switch active tab correctly.
                  </li>
                  <li>
                    <strong>Event Composition:</strong> User <code>onClick</code> must execute alongside internal tab selection.
                  </li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/01-compound-component-context/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  <code>React.cloneElement</code> only merges props onto immediate children. Always prefer the Context API for compound components that require arbitrary JSX nesting.
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.2' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 3.2 Objective</h3>
                <p>
                  A legacy HOC <code>withSecurityAudit</code> strips static properties and swallows refs:
                </p>
                <ul style={{ marginTop: '0.5rem' }}>
                  <li><strong>Lost Ref:</strong> Auto-focusing fails with <code>inputRef.current is null</code>.</li>
                  <li><strong>Lost Statics:</strong> <code>supportedCiphers</code> evaluates to <code>undefined</code>.</li>
                  <li><strong>DevTools DisplayName:</strong> Shows up as <code>Anonymous</code>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Wrap component with <code>React.forwardRef</code>.</li>
                  <li>Hoist static members (<code>supportedCiphers</code>, <code>formatCipher</code>) onto the HOC wrapper.</li>
                  <li>Assign explicit <code>displayName = withSecurityAudit(...)</code>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/02-hoc-ref-and-statics/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  HOCs return new component functions. Any properties attached to the original component must be explicitly copied (or hoisted via <code>hoist-non-react-statics</code>).
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.3' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 3.3 Objective</h3>
                <p>
                  A multi-step Stepper naively iterates over <code>props.children</code> as an array.
                </p>
                <ul style={{ marginTop: '0.5rem' }}>
                  <li><strong>Opaque Children Trap:</strong> Conditional steps (<code>{'{flag && <Step />}'}</code>) inject boolean <code>false</code> into children, breaking step counting and crashing on <code>child.props</code>.</li>
                  <li><strong>Inflexible Controls:</strong> Navigation controls are hardcoded instead of delegated.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Normalize children with <code>Children.toArray(children)</code>.</li>
                  <li>Guard with <code>React.isValidElement</code>.</li>
                  <li>Support Render Prop / custom control delegation.</li>
                  <li>Clamp active step when total step count decreases dynamically.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/03-children-internals-render-props/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Never treat <code>props.children</code> as a plain JS array. Use <code>Children.toArray()</code> to flatten nested arrays, filter out booleans/null, and preserve key stability.
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.4' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Ejercicio Real del Examen: Tabs</h3>
                <p>
                  Crear un menú de pestañas desde cero con la estructura:
                </p>
                <pre style={{ fontSize: '0.75rem', background: '#0f172a', color: '#f8fafc', padding: '0.5rem', borderRadius: 6, overflowX: 'auto' }}>
                  {`<Suspense fallback={<div>Loading...</div>}>
  <Tabs defaultTab={0}>
    <Tab name="tab1">Tab 1</Tab>
    <Tab name="tab2">Tab 2</Tab>
    <Tab name="tab3">Tab 3</Tab>
  </Tabs>
</Suspense>`}
                </pre>
              </div>

              <div className="sidebar-card">
                <h3>📋 Requerimientos Cumplidos</h3>
                <ul>
                  <li><strong>Children Heterogéneos:</strong> Acepta texto, números, componentes y elementos HTML.</li>
                  <li><strong>Children.map + cloneElement:</strong> Generación de botones e inyección de <code>isActive</code>.</li>
                  <li><strong>createContext:</strong> Proveedor para comunicación entre Tabs y Tab.</li>
                  <li><strong>startTransition + Suspense:</strong> Evita el "Flash of Fallback" al navegar a componentes asíncronos.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 Archivos de Estudio</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/04-exam-tabs-solution/Tabs.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.5' && (
            <>
              <div className="sidebar-card">
                <h3>🔥 Challenge 3.5: Tabs Mastery Lab</h3>
                <p>
                  Build the full Senior Tabs architecture from scratch integrating:
                </p>
                <ul>
                  <li><strong>Children API:</strong> Two-pass <code>Children.map</code> + <code>cloneElement</code>.</li>
                  <li><strong>Suspense & useTransition:</strong> Smooth transitions without "Flash of Fallback".</li>
                  <li><strong>useDeferredValue:</strong> Responsive 1,200 item filtering.</li>
                  <li><strong>useOptimistic:</strong> Instant mutation feedback.</li>
                  <li><strong>ErrorBoundary:</strong> Runtime crash containment and retry.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/05-senior-tabs-mastery/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.6' && (
            <>
              <div className="sidebar-card">
                <h3>🎠 Reto 1: Carousel & Slide</h3>
                <p>
                  Construir <code>&lt;Carousel&gt;</code> y <code>&lt;Slide&gt;</code> desde cero usando <code>React.Children</code>.
                </p>
                <ul>
                  <li><strong>Filtrado Seguro:</strong> Soportar condicionales y filtrar con <code>React.isValidElement</code>.</li>
                  <li><strong>Inspección de Props:</strong> Extraer <code>title</code> y <code>badge</code> para los thumbnails/píldoras.</li>
                  <li><strong>Controles:</strong> Botones Prev/Next con límites de navegación (disabled).</li>
                  <li><strong>Inyección:</strong> Inyectar <code>isActive</code> con <code>React.cloneElement</code> o Context.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 Archivo a Editar</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/06-children-challenge/01-carousel/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.7' && (
            <>
              <div className="sidebar-card">
                <h3>🪗 Reto 2: Accordion & Item</h3>
                <p>
                  Construir <code>&lt;Accordion&gt;</code> y <code>&lt;AccordionItem&gt;</code> desde cero usando <code>React.Children</code>.
                </p>
                <ul>
                  <li><strong>Filtrado Seguro:</strong> Filtrar condicionales con <code>React.isValidElement</code>.</li>
                  <li><strong>Modo Exclusivo vs Múltiple:</strong> Soportar <code>allowMultiple</code> (true/false) y <code>defaultExpanded</code>.</li>
                  <li><strong>Inyección:</strong> Inyectar <code>index</code>, <code>isOpen</code> y <code>onToggle</code> vía <code>cloneElement</code> o Context.</li>
                  <li><strong>Accesibilidad ARIA:</strong> <code>aria-expanded</code>, <code>aria-controls</code> y <code>role="region"</code>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 Archivo a Editar</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/06-children-challenge/02-accordion/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.8' && (
            <>
              <div className="sidebar-card">
                <h3>⏱️ Reto 3: Timeline & Step</h3>
                <p>
                  Construir <code>&lt;Timeline&gt;</code> y <code>&lt;TimelineStep&gt;</code> desde cero usando <code>React.Children</code>.
                </p>
                <ul>
                  <li><strong>Filtrado Seguro:</strong> Filtrar condicionales con <code>React.isValidElement</code>.</li>
                  <li><strong>Cálculo Posicional:</strong> Inyectar <code>isLast</code> para omitir la línea vertical final.</li>
                  <li><strong>Estado Relativo:</strong> Calcular <code>status</code> ('completed', 'current', 'upcoming') según <code>activeStep</code>.</li>
                  <li><strong>Semántica:</strong> Listas semánticas y <code>aria-current="step"</code>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 Archivo a Editar</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/06-children-challenge/03-timeline/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.9' && (
            <>
              <div className="sidebar-card">
                <h3>🛰️ Reto 3.9: Performance & Composition</h3>
                <p>
                  Construye un centro de control operativo con las APIs de composición dinámica y hooks de optimización concurrente.
                </p>
                <ul style={{ paddingLeft: '1.2rem', margin: '0.5rem 0', fontSize: '0.85rem' }}>
                  <li><strong>React.Children & cloneElement:</strong> Pestañas dinámicas e inyección de props.</li>
                  <li><strong>useTransition:</strong> Navegación no-bloqueante entre paneles con <code>isPending</code>.</li>
                  <li><strong>useOptimistic & React.memo:</strong> Despliegues inmediatos sin re-renders fantasma.</li>
                  <li><strong>useDeferredValue & useMemo:</strong> Búsqueda sobre 3,000 registros con cálculo agregado.</li>
                  <li><strong>Suspense & use(promise):</strong> Telemetría en vivo con React 19 nativo.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 Archivo a Editar</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/07-performance-composition-hub/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.10' && (
            <>
              <div className="sidebar-card">
                <h3>🚨 Reto 3.10: Command & FinOps</h3>
                <p>
                  Lienzo en blanco para dominar desde cero los casos borde de composición, concurrencia y optimización.
                </p>
                <ul style={{ paddingLeft: '1.2rem', margin: '0.5rem 0', fontSize: '0.85rem' }}>
                  <li><strong>Fallback Derivado:</strong> Soportar vista condicional ocultándose sin <code>useEffect</code>.</li>
                  <li><strong>Transición Pura:</strong> Indicador en tab clickeado sin leer <code>useRef</code> en render.</li>
                  <li><strong>Upsert Optimista:</strong> Crear, reintentar fallidos (<code>inc-2</code>) y limpiar sin keys duplicadas.</li>
                  <li><strong>useCallback [] & memo:</strong> Cero re-renders de tarjetas existentes tras <code>await</code>.</li>
                  <li><strong>Deferred & Métricas:</strong> Búsqueda case-insensitive real + promedio sin <code>NaN</code>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 Archivos del Reto</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/03-component-composition/08-incident-command-center/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}

          {activeChapter === 4 && activeChallenge4 === '4.1' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 4.1 Objective</h3>
                <p>
                  A combined context provider <code>{'<SprintContext.Provider value={{ state, dispatch }}>'}</code> forces all consumers to re-render on every state change.
                </p>
                <ul style={{ marginTop: '0.5rem' }}>
                  <li>Clicking "Advance Status" re-renders the <code>SprintToolbar</code> even though it only needs <code>dispatch</code>!</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Split into <code>SprintStateContext</code> and <code>SprintDispatchContext</code>.</li>
                  <li>Implement <code>useSprintState()</code> and <code>useSprintDispatch()</code> with invariant guards.</li>
                  <li>Ensure <code>SprintToolbar</code> consumes only <code>useSprintDispatch()</code>.</li>
                  <li>Verify: Advancing tasks leaves <code>SprintToolbar</code> at <strong>Render Count: 1</strong>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/04-state-architecture/01-dual-context-decoupling/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  <code>dispatch</code> from <code>useReducer</code> has stable reference identity across re-renders. Decoupling it into its own context eliminates re-renders for action-only components.
                </p>
              </div>
            </>
          )}

          {activeChapter === 4 && activeChallenge4 === '4.2' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 4.2 Objective</h3>
                <p>
                  The Cart Ledger freezes because the reducer mutates items in-place (<code>item.quantity = ...</code>, <code>splice()</code>) and returns the same <code>state</code> reference.
                </p>
                <ul style={{ marginTop: '0.5rem' }}>
                  <li>React's <code>Object.is</code> check sees matching references and skips re-rendering.</li>
                  <li>The reducer contains impure side-effects (<code>localStorage</code>, <code>Math.random</code>).</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Immutable updates using <code>.map()</code>, <code>.filter()</code>, and spreading.</li>
                  <li>Pure reducer: remove all side-effects and non-deterministic calculations.</li>
                  <li>Wrap all switch cases in block scopes <code>{'{ ... }'}</code>.</li>
                  <li>Verify: Clicking <code>+</code>/<code>-</code> and "Remove" immediately updates the DOM.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/04-state-architecture/02-reducer-purity-mutation/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Reducers must be pure mathematical functions <code>(state, action) =&gt; newState</code>. Never mutate state in-place or execute side-effects inside a reducer.
                </p>
              </div>
            </>
          )}

          {activeChapter === 4 && activeChallenge4 === '4.3' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 4.3 Objective</h3>
                <p>
                  Independent boolean flags (<code>isLoading</code>, <code>isSuccess</code>, <code>isError</code>) create impossible states (e.g., error banner remaining visible while loading is true).
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Model state as a <strong>Discriminated Union</strong> (<code>status: 'idle' | 'processing' | 'success' | 'error'</code>).</li>
                  <li>Consolidate micro-action waterfalls into coarse-grained domain actions.</li>
                  <li>Ensure retrying immediately clears error banners with zero UI collisions.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/04-state-architecture/03-action-granularity-invariants/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Make impossible states unrepresentable. Replace multiple independent booleans with a tagged union state machine.
                </p>
              </div>
            </>
          )}

          {activeChapter === 5 && activeChallenge5 === '5.1' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 5.1 Objective</h3>
                <p>
                  The network telemetry hook triggers an infinite re-render loop error:
                  <code>"The result of getSnapshot should be cached to avoid an infinite loop"</code>.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Return a stable cached reference in <code>getSnapshot</code>.</li>
                  <li>Supply <code>getServerSnapshot</code> for SSR hydration consistency.</li>
                  <li>Verify: Clicking "Simulate Store Ping" updates with exactly 1 render per event.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/05-advanced-hooks/01-sync-external-store-trap/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  <code>useSyncExternalStore</code> compares snapshots using <code>Object.is</code>. Returning a newly allocated object literal <code>() =&gt; ({'{...}'})</code> causes an infinite loop!
                </p>
              </div>
            </>
          )}

          {activeChapter === 5 && activeChallenge5 === '5.2' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 5.2 Objective</h3>
                <p>
                  Measuring anchor bounding rects inside <code>useEffect</code> paints the tooltip at <code>(0, 0)</code> before jumping into place, causing an obvious visual flicker.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Replace <code>useEffect</code> with <code>useLayoutEffect</code> for synchronous DOM measurement before paint.</li>
                  <li>Implement isomorphic fallback for SSR safety (<code>typeof window !== 'undefined'</code>).</li>
                  <li>Verify: The popover appears directly in place with zero layout shift.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/05-advanced-hooks/02-layout-effect-flicker/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  <code>useLayoutEffect</code> runs synchronously after DOM mutations and before the browser paints. It is specifically designed for DOM measurements and layout adjustments.
                </p>
              </div>
            </>
          )}

          {activeChapter === 5 && activeChallenge5 === '5.3' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 5.3 Objective</h3>
                <p>
                  A security form calls <code>useId()</code> inside a loop, uses global counters (SSR mismatch), and lacks WAI-ARIA input associations.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Call <code>useId()</code> once at top-level and derive sub-element IDs (<code>${'{baseId}'}-email</code>).</li>
                  <li>Pair <code>htmlFor</code> and <code>aria-describedby</code> with inputs and hints.</li>
                  <li>Use stable domain entity IDs (<code>contact.id</code>) as React list keys.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/05-advanced-hooks/03-use-id-accessibility-keys/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Never use <code>useId()</code> as a React list key! <code>useId</code> generates tree-positional IDs meant for HTML accessibility attributes, not dynamic list reconciliation.
                </p>
              </div>
            </>
          )}

          {activeChapter === 6 && activeChallenge6 === '6.1' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 6.1 Objective</h3>
                <p>
                  The submit button fails to disable during submission because <code>useFormStatus</code> is called directly in the component that declares <code>&lt;form&gt;</code>.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Extract the submit button into a separate child component <code>&lt;SubmitButton /&gt;</code>.</li>
                  <li>Render <code>&lt;SubmitButton /&gt;</code> inside the <code>&lt;form&gt;</code>.</li>
                  <li>Verify: Submitting disables the button with <strong>"⏳ Saving profile..."</strong>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/06-form-architecture/01-react19-actions-form-status/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  <code>useFormStatus</code> must be called from a child component rendered <em>inside</em> the <code>&lt;form&gt;</code> to read form context properly.
                </p>
              </div>
            </>
          )}

          {activeChapter === 6 && activeChallenge6 === '6.2' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 6.2 Objective</h3>
                <p>
                  Controlled inputs re-render the entire form and the heavy <code>&lt;ExpensiveTaxValidator /&gt;</code> on every single keystroke.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Switch to uncontrolled inputs with <code>defaultValue</code> and <code>name</code>.</li>
                  <li>Extract values on submit using <code>new FormData(e.currentTarget)</code>.</li>
                  <li>Verify: Typing leaves the <strong>Tax Validator at Render Count: 1</strong>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/06-form-architecture/02-controlled-vs-uncontrolled/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Uncontrolled form inputs delegate typing buffer state to the DOM, completely eliminating keystroke re-render waterfalls.
                </p>
              </div>
            </>
          )}

          {activeChapter === 6 && activeChallenge6 === '6.3' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 6.3 Objective</h3>
                <p>
                  Calling <code>.parse()</code> on invalid data throws runtime exceptions that crash the component.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Use <code>KycSchema.safeParse()</code> to validate without throwing.</li>
                  <li>Map errors to fields using <code>result.error.flatten().fieldErrors</code>.</li>
                  <li>Derive TypeScript type using <code>z.infer&lt;typeof KycSchema&gt;</code>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/06-form-architecture/03-zod-schema-validation/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Always use <code>.safeParse()</code> in client-side form handlers. Zod schemas are immutable and return new schema instances on method chaining.
                </p>
              </div>
            </>
          )}

          {activeChapter === 8 && activeChallenge8 === '8.1' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 8.1 Objective</h3>
                <p>
                  <code>CustomErrorBoundary</code> performs illegal side effects (telemetry logging) inside <code>static getDerivedStateFromError</code>, violating render-phase purity, and lacks commit-phase logging and state recovery.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Keep <code>static getDerivedStateFromError</code> pure: return <code>{'{ hasError: true, error }'}</code> without side effects.</li>
                  <li>Log telemetry and <code>componentStack</code> inside <code>componentDidCatch(error, errorInfo)</code>.</li>
                  <li>Implement <code>handleReset</code> to clear state and call <code>onReset?.()</code>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/08-error-boundaries/01-class-boundary-lifecycle/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  <code>getDerivedStateFromError</code> runs during the render phase and must remain completely pure. Side effects, telemetry, and component stack capture belong strictly inside <code>componentDidCatch</code>.
                </p>
              </div>
            </>
          )}

          {activeChapter === 8 && activeChallenge8 === '8.2' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 8.2 Objective</h3>
                <p>
                  An async wire transfer API rejection fails to trigger the <code>&lt;BankErrorBoundary&gt;</code> because Error Boundaries do not catch errors inside async callbacks or event handlers.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Implement <code>useErrorBoundaryBridge</code> using a state setter that throws inside React's render phase.</li>
                  <li>Forward caught async errors in <code>handleExecute</code> to <code>showBoundary(err)</code>.</li>
                  <li>Verify: Executing a transfer over $5,000 immediately activates the error boundary fallback.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/08-error-boundaries/02-async-event-error-bridge/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Error Boundaries only catch errors during render, lifecycle methods, and constructors. To catch errors in event handlers or async promises, bridge them to render using <code>showBoundary()</code>.
                </p>
              </div>
            </>
          )}

          {activeChapter === 8 && activeChallenge8 === '8.3' && (
            <>
              <div className="sidebar-card">
                <h3>🎯 Challenge 8.3 Objective</h3>
                <p>
                  Switching navigation from a crashed workspace (Beta) to a healthy workspace (Gamma) leaves the UI permanently locked on the error fallback because the boundary doesn't inspect reset keys.
                </p>
              </div>

              <div className="sidebar-card">
                <h3>📋 Acceptance Criteria</h3>
                <ul>
                  <li>Implement <code>resetKeys</code> comparison in <code>componentDidUpdate</code> of <code>DeclarativeErrorBoundary</code>.</li>
                  <li>When any key in <code>resetKeys</code> changes, automatically reset the boundary state.</li>
                  <li>Pass <code>resetKeys={'{[selectedProjectId]}'}</code> to the boundary wrapper.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 File to Edit</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/08-error-boundaries/03-reset-keys-recovery/Problem.tsx
                  </code>
                </p>
              </div>

              <div className="sidebar-card">
                <h3>💡 Certification Tip</h3>
                <p>
                  Missing reset keys trap: Failing to pass <code>resetKeys</code> to error boundaries leaves users trapped on error screens during SPA navigation. Always link boundary reset keys to route paths or entity IDs.
                </p>
              </div>
            </>
          )}

          {activeChapter === 9 && activeChallenge9 === '9.1' && (
            <>
              <div className="sidebar-card">
                <h3>🎓 Simulacro 9.1: Exam Tabs</h3>
                <p>
                  Réplica fiel del ejercicio de examen (<code>exam.md</code>) en lienzo en blanco con <code>&lt;Suspense&gt;</code> externo.
                </p>
                <ul style={{ paddingLeft: '1.2rem', margin: '0.5rem 0', fontSize: '0.85rem' }}>
                  <li><strong>Children + Context + cloneElement:</strong> Combina las 3 APIs recomendadas por el examen.</li>
                  <li><strong>Suspense Externo:</strong> Evita desmontar la barra de <code>&lt;Tabs&gt;</code> usando <code>useTransition</code>.</li>
                  <li><strong>Children Heterogéneos:</strong> Soporta strings, números (<code>0</code>), HTML, componentes con estado y async.</li>
                  <li><strong>Índice Derivado:</strong> Resuelve condicionales y <code>defaultTab</code> fuera de rango sin <code>useEffect</code>.</li>
                </ul>
              </div>

              <div className="sidebar-card">
                <h3>📁 Archivo a Editar</h3>
                <p>
                  <code style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
                    src/topics/09-exam-simulation/01-exam-tabs-suspense/Problem.tsx
                  </code>
                </p>
              </div>
            </>
          )}
        </aside>

        {/* Right Canvas: Active Component Workspace */}
        <section className="hub-canvas">
          {activeChapter === 1 && activeChallenge1 === '1.1' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode1_1 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode1_1('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode1_1 === 'solution-deferred' ? 'active' : ''
                      }`}
                    onClick={() => setViewMode1_1('solution-deferred')}
                  >
                    ✅ Solution (useDeferredValue)
                  </button>
                  <button
                    className={`mode-pill ${viewMode1_1 === 'solution-transition' ? 'active' : ''
                      }`}
                    onClick={() => setViewMode1_1('solution-transition')}
                  >
                    ✅ Solution (useTransition)
                  </button>
                </div>
              </div>
              {viewMode1_1 === 'problem' && <Problem1_1 />}
              {viewMode1_1 === 'solution-deferred' && <SolutionDeferredValue />}
              {viewMode1_1 === 'solution-transition' && <SolutionTransition />}
            </>
          )}

          {activeChapter === 1 && activeChallenge1 === '1.2' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode1_2 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode1_2('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode1_2 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode1_2('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
              </div>
              {viewMode1_2 === 'problem' && <Problem1_2 />}
              {viewMode1_2 === 'solution' && <Solution1_2 />}
            </>
          )}

          {activeChapter === 1 && activeChallenge1 === '1.3' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode1_3 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode1_3('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode1_3 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode1_3('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
              </div>
              {viewMode1_3 === 'problem' && <Problem1_3 />}
              {viewMode1_3 === 'solution' && <Solution1_3 />}
            </>
          )}

          {activeChapter === 2 && activeChallenge2 === '2.1' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode2_1 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode2_1('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode2_1 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode2_1('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode2_1 === 'problem' && <span>Editing: <strong>02-rendering-optimization/01-zero-memo-composition/Problem.tsx</strong></span>}
                  {viewMode2_1 === 'solution' && <span>Viewing: <strong>02-rendering-optimization/01-zero-memo-composition/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode2_1 === 'problem' && <Problem2_1 />}
              {viewMode2_1 === 'solution' && <Solution2_1 />}
            </>
          )}

          {activeChapter === 2 && activeChallenge2 === '2.2' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode2_2 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode2_2('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode2_2 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode2_2('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode2_2 === 'problem' && <span>Editing: <strong>02-rendering-optimization/02-are-props-equal-trap/Problem.tsx</strong></span>}
                  {viewMode2_2 === 'solution' && <span>Viewing: <strong>02-rendering-optimization/02-are-props-equal-trap/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode2_2 === 'problem' && <Problem2_2 />}
              {viewMode2_2 === 'solution' && <Solution2_2 />}
            </>
          )}

          {activeChapter === 2 && activeChallenge2 === '2.3' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode2_3 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode2_3('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode2_3 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode2_3('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode2_3 === 'problem' && <span>Editing: <strong>02-rendering-optimization/03-react-compiler-bailouts/Problem.tsx</strong></span>}
                  {viewMode2_3 === 'solution' && <span>Viewing: <strong>02-rendering-optimization/03-react-compiler-bailouts/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode2_3 === 'problem' && <Problem2_3 />}
              {viewMode2_3 === 'solution' && <Solution2_3 />}
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.1' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode3_1 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode3_1('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode3_1 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode3_1('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode3_1 === 'problem' && <span>Editing: <strong>03-component-composition/01-compound-component-context/Problem.tsx</strong></span>}
                  {viewMode3_1 === 'solution' && <span>Viewing: <strong>03-component-composition/01-compound-component-context/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode3_1 === 'problem' && <Problem3_1 />}
              {viewMode3_1 === 'solution' && <Solution3_1 />}
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.2' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode3_2 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode3_2('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode3_2 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode3_2('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode3_2 === 'problem' && <span>Editing: <strong>03-component-composition/02-hoc-ref-and-statics/Problem.tsx</strong></span>}
                  {viewMode3_2 === 'solution' && <span>Viewing: <strong>03-component-composition/02-hoc-ref-and-statics/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode3_2 === 'problem' && <Problem3_2 />}
              {viewMode3_2 === 'solution' && <Solution3_2 />}
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.3' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode3_3 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode3_3('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode3_3 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode3_3('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode3_3 === 'problem' && <span>Editing: <strong>03-component-composition/03-children-internals-render-props/Problem.tsx</strong></span>}
                  {viewMode3_3 === 'solution' && <span>Viewing: <strong>03-component-composition/03-children-internals-render-props/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode3_3 === 'problem' && <Problem3_3 />}
              {viewMode3_3 === 'solution' && <Solution3_3 />}
            </>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.4' && (
            <div className="canvas-content" style={{ padding: '1rem 0' }}>
              <ExamTabsDemo />
            </div>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.5' && (
            <div className="canvas-content" style={{ padding: '1rem 0' }}>
              <Problem3_5 />
            </div>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.6' && (
            <div className="canvas-content" style={{ padding: '1rem 0' }}>
              <ProblemCarousel />
            </div>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.7' && (
            <div className="canvas-content" style={{ padding: '1rem 0' }}>
              <ProblemAccordion />
            </div>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.8' && (
            <div className="canvas-content" style={{ padding: '1rem 0' }}>
              <ProblemTimeline />
            </div>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.9' && (
            <div className="canvas-content" style={{ padding: '1rem 0' }}>
              <Problem3_9 />
            </div>
          )}

          {activeChapter === 3 && activeChallenge3 === '3.10' && (
            <div className="canvas-content" style={{ padding: '1rem 0' }}>
              <Problem3_10 />
            </div>
          )}

          {activeChapter === 4 && activeChallenge4 === '4.1' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode4_1 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode4_1('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode4_1 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode4_1('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode4_1 === 'problem' && <span>Editing: <strong>04-state-architecture/01-dual-context-decoupling/Problem.tsx</strong></span>}
                  {viewMode4_1 === 'solution' && <span>Viewing: <strong>04-state-architecture/01-dual-context-decoupling/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode4_1 === 'problem' && <Problem4_1 />}
              {viewMode4_1 === 'solution' && <Solution4_1 />}
            </>
          )}

          {activeChapter === 4 && activeChallenge4 === '4.2' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode4_2 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode4_2('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode4_2 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode4_2('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode4_2 === 'problem' && <span>Editing: <strong>04-state-architecture/02-reducer-purity-mutation/Problem.tsx</strong></span>}
                  {viewMode4_2 === 'solution' && <span>Viewing: <strong>04-state-architecture/02-reducer-purity-mutation/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode4_2 === 'problem' && <Problem4_2 />}
              {viewMode4_2 === 'solution' && <Solution4_2 />}
            </>
          )}

          {activeChapter === 4 && activeChallenge4 === '4.3' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode4_3 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode4_3('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode4_3 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode4_3('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode4_3 === 'problem' && <span>Editing: <strong>04-state-architecture/03-action-granularity-invariants/Problem.tsx</strong></span>}
                  {viewMode4_3 === 'solution' && <span>Viewing: <strong>04-state-architecture/03-action-granularity-invariants/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode4_3 === 'problem' && <Problem4_3 />}
              {viewMode4_3 === 'solution' && <Solution4_3 />}
            </>
          )}

          {activeChapter === 5 && activeChallenge5 === '5.1' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode5_1 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode5_1('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode5_1 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode5_1('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode5_1 === 'problem' && <span>Editing: <strong>05-advanced-hooks/01-sync-external-store-trap/Problem.tsx</strong></span>}
                  {viewMode5_1 === 'solution' && <span>Viewing: <strong>05-advanced-hooks/01-sync-external-store-trap/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode5_1 === 'problem' && <Problem5_1 />}
              {viewMode5_1 === 'solution' && <Solution5_1 />}
            </>
          )}

          {activeChapter === 5 && activeChallenge5 === '5.2' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode5_2 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode5_2('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode5_2 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode5_2('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode5_2 === 'problem' && <span>Editing: <strong>05-advanced-hooks/02-layout-effect-flicker/Problem.tsx</strong></span>}
                  {viewMode5_2 === 'solution' && <span>Viewing: <strong>05-advanced-hooks/02-layout-effect-flicker/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode5_2 === 'problem' && <Problem5_2 />}
              {viewMode5_2 === 'solution' && <Solution5_2 />}
            </>
          )}

          {activeChapter === 5 && activeChallenge5 === '5.3' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode5_3 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode5_3('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode5_3 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode5_3('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode5_3 === 'problem' && <span>Editing: <strong>05-advanced-hooks/03-use-id-accessibility-keys/Problem.tsx</strong></span>}
                  {viewMode5_3 === 'solution' && <span>Viewing: <strong>05-advanced-hooks/03-use-id-accessibility-keys/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode5_3 === 'problem' && <Problem5_3 />}
              {viewMode5_3 === 'solution' && <Solution5_3 />}
            </>
          )}

          {activeChapter === 6 && activeChallenge6 === '6.1' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode6_1 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode6_1('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode6_1 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode6_1('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode6_1 === 'problem' && <span>Editing: <strong>06-form-architecture/01-react19-actions-form-status/Problem.tsx</strong></span>}
                  {viewMode6_1 === 'solution' && <span>Viewing: <strong>06-form-architecture/01-react19-actions-form-status/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode6_1 === 'problem' && <Problem6_1 />}
              {viewMode6_1 === 'solution' && <Solution6_1 />}
            </>
          )}

          {activeChapter === 6 && activeChallenge6 === '6.2' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode6_2 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode6_2('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode6_2 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode6_2('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode6_2 === 'problem' && <span>Editing: <strong>06-form-architecture/02-controlled-vs-uncontrolled/Problem.tsx</strong></span>}
                  {viewMode6_2 === 'solution' && <span>Viewing: <strong>06-form-architecture/02-controlled-vs-uncontrolled/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode6_2 === 'problem' && <Problem6_2 />}
              {viewMode6_2 === 'solution' && <Solution6_2 />}
            </>
          )}

          {activeChapter === 6 && activeChallenge6 === '6.3' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode6_3 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode6_3('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode6_3 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode6_3('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode6_3 === 'problem' && <span>Editing: <strong>06-form-architecture/03-zod-schema-validation/Problem.tsx</strong></span>}
                  {viewMode6_3 === 'solution' && <span>Viewing: <strong>06-form-architecture/03-zod-schema-validation/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode6_3 === 'problem' && <Problem6_3 />}
              {viewMode6_3 === 'solution' && <Solution6_3 />}
            </>
          )}

          {activeChapter === 8 && activeChallenge8 === '8.1' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode8_1 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode8_1('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode8_1 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode8_1('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode8_1 === 'problem' && <span>Editing: <strong>08-error-boundaries/01-class-boundary-lifecycle/Problem.tsx</strong></span>}
                  {viewMode8_1 === 'solution' && <span>Viewing: <strong>08-error-boundaries/01-class-boundary-lifecycle/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode8_1 === 'problem' && <Problem8_1 />}
              {viewMode8_1 === 'solution' && <Solution8_1 />}
            </>
          )}

          {activeChapter === 8 && activeChallenge8 === '8.2' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode8_2 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode8_2('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode8_2 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode8_2('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode8_2 === 'problem' && <span>Editing: <strong>08-error-boundaries/02-async-event-error-bridge/Problem.tsx</strong></span>}
                  {viewMode8_2 === 'solution' && <span>Viewing: <strong>08-error-boundaries/02-async-event-error-bridge/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode8_2 === 'problem' && <Problem8_2 />}
              {viewMode8_2 === 'solution' && <Solution8_2 />}
            </>
          )}

          {activeChapter === 8 && activeChallenge8 === '8.3' && (
            <>
              <div className="canvas-toolbar">
                <div className="mode-pills">
                  <button
                    className={`mode-pill ${viewMode8_3 === 'problem' ? 'active' : ''}`}
                    onClick={() => setViewMode8_3('problem')}
                  >
                    🛠️ My Code (Problem.tsx)
                  </button>
                  <button
                    className={`mode-pill ${viewMode8_3 === 'solution' ? 'active' : ''}`}
                    onClick={() => setViewMode8_3('solution')}
                  >
                    ✅ Reference Solution
                  </button>
                </div>
                <div className="file-hint">
                  {viewMode8_3 === 'problem' && <span>Editing: <strong>08-error-boundaries/03-reset-keys-recovery/Problem.tsx</strong></span>}
                  {viewMode8_3 === 'solution' && <span>Viewing: <strong>08-error-boundaries/03-reset-keys-recovery/Solution.tsx</strong></span>}
                </div>
              </div>
              {viewMode8_3 === 'problem' && <Problem8_3 />}
              {viewMode8_3 === 'solution' && <Solution8_3 />}
            </>
          )}

          {activeChapter === 9 && activeChallenge9 === '9.1' && (
            <div className="canvas-content" style={{ padding: '1rem 0' }}>
              <Problem9_1 />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
