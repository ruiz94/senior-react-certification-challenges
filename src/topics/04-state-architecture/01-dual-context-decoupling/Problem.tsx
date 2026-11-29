import React, { createContext, useContext, useReducer, useRef, useEffect, useState, type Dispatch } from 'react';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 4.1: DUAL-CONTEXT PATTERN & RE-RENDER DECOUPLING
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * You are maintaining an enterprise Agile Sprint Board.
 * The team is complaining about performance sluggishness on larger boards.
 * 
 * Open the live preview and watch the "Render Count" badges:
 * 1. Notice the toolbar at the top:
 *    `<SprintToolbar />` has an "Add Task" button and "Clear Done" button.
 *    It ONLY dispatches actions; it does not read tasks list or stats!
 * 2. Click "Toggle Status" on any task below, or click "Add Task".
 *    LOOK AT THE TOOLBAR RENDER COUNT: It increments on EVERY state change!
 * 
 * Why?
 * The developer combined state and dispatch into a single context:
 * `<SprintContext.Provider value={{ state, dispatch }}>`
 * Whenever `state` updates, the provider's value changes, forcing EVERY consumer
 * to re-render—including components that only need `dispatch`!
 * 
 * 🎯 YOUR MISSION:
 * Refactor to the Senior Dual-Context Architecture:
 * 
 * 1. Split into two independent contexts:
 *    - `SprintStateContext = createContext<SprintState | null>(null);`
 *    - `SprintDispatchContext = createContext<Dispatch<SprintAction> | null>(null);`
 * 
 * 2. Create dedicated invariant hooks:
 *    - `useSprintState()`: reads `SprintStateContext` (throws if outside Provider).
 *    - `useSprintDispatch()`: reads `SprintDispatchContext` (throws if outside Provider).
 * 
 * 3. Update `<SprintProvider>`:
 *    Nest the providers:
 *    ```tsx
 *    <SprintStateContext.Provider value={state}>
 *      <SprintDispatchContext.Provider value={dispatch}>
 *        {children}
 *      </SprintDispatchContext.Provider>
 *    </SprintStateContext.Provider>
 *    ```
 * 
 * 4. Update Consumers:
 *    - `<SprintToolbar />` and `<QuickAddForm />` must consume ONLY `useSprintDispatch()`.
 *    - `<TaskList />` and `<SprintStats />` consume `useSprintState()`.
 * 
 * 5. Verify:
 *    - Toggling task statuses updates the board immediately.
 *    - The `<SprintToolbar />` Render Count stays permanently at **1**!
 * ---------------------------------------------------------------------------
 */

// ============================================================================
// 📦 TYPES & REDUCER
// ============================================================================

export interface Task {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
}

export interface SprintState {
  tasks: Task[];
}

export type SprintAction =
  | { type: 'ADD_TASK'; title: string }
  | { type: 'TOGGLE_STATUS'; id: string }
  | { type: 'CLEAR_COMPLETED' };

const INITIAL_TASKS: Task[] = [
  { id: 'task-1', title: 'Implement OAuth2 PKCE flow', status: 'done' },
  { id: 'task-2', title: 'Audit re-renders in checkout modal', status: 'in_progress' },
  { id: 'task-3', title: 'Migrate to React 19 Actions', status: 'todo' },
];

function sprintReducer(state: SprintState, action: SprintAction): SprintState {
  switch (action.type) {
    case 'ADD_TASK': {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        title: action.title,
        status: 'todo',
      };
      return { ...state, tasks: [newTask, ...state.tasks] };
    }
    case 'TOGGLE_STATUS': {
      const nextStatusMap: Record<Task['status'], Task['status']> = {
        todo: 'in_progress',
        in_progress: 'done',
        done: 'todo',
      };
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, status: nextStatusMap[t.status] } : t
        ),
      };
    }
    case 'CLEAR_COMPLETED': {
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.status !== 'done'),
      };
    }
    default:
      return state;
  }
}

// ============================================================================
// 🔴 BROKEN SINGLE-CONTEXT IMPLEMENTATION
// ============================================================================

type SprintStateContextType = SprintState;
type SprintDispatchContextType = Dispatch<SprintAction>

// 🔴 ANTI-PATTERN: Single combined context binds state & dispatch together
const SprintStateContext = createContext<SprintStateContextType | null>(null);
const SprintDispatchContext = createContext<SprintDispatchContextType | null>(null);

export function useSprintState() {
  const state = useContext(SprintStateContext);
  if (!state) {
    throw new Error('useSprint must be used within SprintProvider');
  }
  return state;
}

export function useSprintDispatch() {
  const dispatch = useContext(SprintDispatchContext);
  if (!dispatch) {
    throw new Error("useSprintDispatch must be used within SprintProvider");
  }
  return dispatch;
}

export function SprintProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(sprintReducer, { tasks: INITIAL_TASKS });

  // 🔴 Every time `state` changes, this new object reference forces ALL consumers to re-render
  return (
    <SprintStateContext.Provider value={state}>
      <SprintDispatchContext.Provider value={dispatch}>
        {children}
      </SprintDispatchContext.Provider>
    </SprintStateContext.Provider>
  );
}

// ============================================================================
// 🖥️ CONSUMER COMPONENTS
// ============================================================================

// Toolbar: ONLY needs dispatch!
function SprintToolbar() {
  // 🔴 BUG: Reading from combined context subscribes this component to state changes!
  const dispatch = useSprintDispatch();

  const [inputTitle, setInputTitle] = useState('');
  const rendersRef = useRef(0);

  rendersRef.current++;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputTitle.trim()) return;
    dispatch({ type: 'ADD_TASK', title: inputTitle.trim() });
    setInputTitle('');
  };

  const isUnnecessary = rendersRef.current > 1;

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: 8,
        padding: '1rem',
        marginBottom: '1rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <h4 style={{ margin: 0, color: '#0f172a' }}>⚡ Dispatch-Only Action Toolbar</h4>
        <span
          style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            padding: '0.2rem 0.6rem',
            borderRadius: 999,
            background: isUnnecessary ? '#fee2e2' : '#dcfce7',
            color: isUnnecessary ? '#991b1b' : '#166534',
          }}
        >
          Renders: {rendersRef.current} {isUnnecessary ? '(⚠️ Wasted Re-render!)' : '(Optimal)'}
        </span>
      </div>

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          value={inputTitle}
          onChange={(e) => setInputTitle(e.target.value)}
          placeholder="New sprint backlog item..."
          style={{
            flex: 1,
            minWidth: 200,
            padding: '0.45rem 0.75rem',
            borderRadius: 6,
            border: '1px solid #94a3b8',
            fontSize: '0.88rem',
          }}
        />
        <button
          type="submit"
          style={{
            background: '#0284c7',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            padding: '0.45rem 0.9rem',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          Add Task
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'CLEAR_COMPLETED' })}
          style={{
            background: '#f1f5f9',
            color: '#475569',
            border: '1px solid #cbd5e1',
            borderRadius: 6,
            padding: '0.45rem 0.9rem',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          Clear Done
        </button>
      </form>
    </div>
  );
}

// Stats Display: Needs state!
function SprintStats() {
  const state = useSprintState();
  const total = state.tasks.length;
  const done = state.tasks.filter((t) => t.status === 'done').length;

  return (
    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
      <div style={{ flex: 1, background: '#f8fafc', padding: '0.75rem', borderRadius: 8, border: '1px solid #e2e8f0' }}>
        <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>TOTAL TASKS</div>
        <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a' }}>{total}</div>
      </div>
      <div style={{ flex: 1, background: '#f8fafc', padding: '0.75rem', borderRadius: 8, border: '1px solid #e2e8f0' }}>
        <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>COMPLETED</div>
        <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#16a34a' }}>{done}</div>
      </div>
    </div>
  );
}

// Task Item Component
const TaskItem = React.memo(function TaskItem({
  task,
  onToggle,
}: {
  task: Task;
  onToggle: (id: string) => void;
}) {
  const statusColors = {
    todo: { bg: '#f1f5f9', text: '#475569', label: 'To Do' },
    in_progress: { bg: '#e0f2fe', text: '#0369a1', label: 'In Progress' },
    done: { bg: '#dcfce7', text: '#166534', label: 'Done' },
  };

  const badge = statusColors[task.status];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.75rem 1rem',
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 8,
        marginBottom: '0.5rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            padding: '0.2rem 0.5rem',
            borderRadius: 4,
            background: badge.bg,
            color: badge.text,
            textTransform: 'uppercase',
          }}
        >
          {badge.label}
        </span>
        <span
          style={{
            fontSize: '0.9rem',
            fontWeight: 500,
            color: task.status === 'done' ? '#94a3b8' : '#1e293b',
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
          }}
        >
          {task.title}
        </span>
      </div>

      <button
        onClick={() => onToggle(task.id)}
        style={{
          background: 'transparent',
          border: '1px solid #cbd5e1',
          borderRadius: 6,
          padding: '0.3rem 0.6rem',
          fontSize: '0.78rem',
          cursor: 'pointer',
          color: '#0284c7',
          fontWeight: 600,
        }}
      >
        Advance Status ➔
      </button>
    </div>
  );
});

// Task List: Needs state & dispatch!
function TaskList() {
  const state = useSprintState();
  const dispatch = useSprintDispatch();

  const handleToggle = (id: string) => {
    dispatch({ type: 'TOGGLE_STATUS', id });
  };

  return (
    <div>
      {state.tasks.map((task) => (
        <TaskItem key={task.id} task={task} onToggle={handleToggle} />
      ))}
    </div>
  );
}

// Main Workspace
export function Problem() {
  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📋 Sprint Kanban (Single Combined Context)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Notice how the Toolbar's render counter increases whenever you advance a task.
        </p>
      </div>

      <SprintProvider>
        <SprintToolbar />
        <SprintStats />
        <TaskList />
      </SprintProvider>

      {/* Diagnostics Card */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#9f1239', fontSize: '0.9rem' }}>
          🔍 Verification Checklist:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#881337', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li>
            Are <code>SprintStateContext</code> and <code>SprintDispatchContext</code> split into two distinct providers?
          </li>
          <li>
            Does <code>SprintToolbar</code> consume ONLY <code>useSprintDispatch()</code>?
          </li>
          <li>
            Clicking <strong>"Advance Status"</strong> on any task leaves the Toolbar Render Count at <strong>1</strong>!
          </li>
        </ul>
      </div>
    </div>
  );
}
