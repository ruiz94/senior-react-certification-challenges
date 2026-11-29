import React, { createContext, useContext, useReducer, useRef, useState, type Dispatch } from 'react';

/**
 * ---------------------------------------------------------------------------
 * SOLUTION 4.1: DUAL-CONTEXT PATTERN FOR RE-RENDER DECOUPLING
 * ---------------------------------------------------------------------------
 * 
 * ✅ ARCHITECTURAL ADVANTAGES:
 * 1. Independent Subscriptions:
 *    `SprintToolbar` subscribes strictly to `SprintDispatchContext`. Since
 *    `dispatch` from `useReducer` has stable reference equality across all
 *    renders, `SprintToolbar` never re-renders when tasks update.
 * 2. Targeted Invariant Checks:
 *    `useSprintState()` and `useSprintDispatch()` fail loudly and clearly if
 *    used outside `<SprintProvider>`.
 * 3. Optimal Rendering:
 *    Advancing tasks updates only components that read `SprintStateContext`
 *    (`<SprintStats>` and `<TaskList>`).
 * ---------------------------------------------------------------------------
 */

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
// ✅ DUAL-CONTEXT ARCHITECTURE
// ============================================================================

const SprintStateContext = createContext<SprintState | null>(null);
const SprintDispatchContext = createContext<Dispatch<SprintAction> | null>(null);

export function useSprintState(): SprintState {
  const context = useContext(SprintStateContext);
  if (!context) {
    throw new Error('useSprintState must be used within a SprintProvider');
  }
  return context;
}

export function useSprintDispatch(): Dispatch<SprintAction> {
  const context = useContext(SprintDispatchContext);
  if (!context) {
    throw new Error('useSprintDispatch must be used within a SprintProvider');
  }
  return context;
}

export function SprintProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(sprintReducer, { tasks: INITIAL_TASKS });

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

// Toolbar: ONLY consumes dispatch!
function SprintToolbar() {
  // ✅ Subscribes strictly to dispatch. Never re-renders on state changes!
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
          Renders: {rendersRef.current} {isUnnecessary ? '(⚠️ Wasted Re-render!)' : '(Optimal: Never Re-renders!)'}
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

// Stats Display: Reads state!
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

// Task List: Reads state, dispatches actions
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
export function Solution() {
  return (
    <div style={{ maxWidth: 680, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📋 Sprint Kanban (Dual-Context Solution)
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          State and Dispatch are split. The Action Toolbar remains at <strong>Render Count: 1</strong>.
        </p>
      </div>

      <SprintProvider>
        <SprintToolbar />
        <SprintStats />
        <TaskList />
      </SprintProvider>

      {/* Success Badge */}
      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 0.4rem 0', color: '#166534', fontSize: '0.9rem' }}>
          ✅ Dual-Context Solution Implemented:
        </h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#15803d', fontSize: '0.85rem', lineHeight: 1.6 }}>
          <li><code>SprintDispatchContext</code> provides a stable <code>dispatch</code> function that never triggers re-renders.</li>
          <li><code>SprintStateContext</code> provides reactive state to display components.</li>
          <li>Action Toolbar stays permanently at <strong>Render Count: 1</strong>!</li>
        </ul>
      </div>
    </div>
  );
}
