import { useState, useDeferredValue, useTransition, memo } from 'react';
import { MOCK_EMPLOYEES, simulateExpensiveComputation, type EmployeeRecord } from './data';

// Memoized expensive component: Crucial for Concurrent React!
// When the parent re-renders urgently, memo skips re-rendering all 300 cards
// until the transition/deferred value actually updates.
const EmployeeCard = memo(function EmployeeCard({ employee }: { employee: EmployeeRecord }) {
  simulateExpensiveComputation();

  return (
    <div className="employee-card">
      <div className="card-header">
        <h4>{employee.name}</h4>
        <span className="badge">{employee.department}</span>
      </div>
      <p className="card-role">{employee.role}</p>
      <div className="card-footer">
        <span>📍 {employee.location}</span>
        <span className="rating">⭐ {employee.rating}</span>
      </div>
    </div>
  );
});

/**
 * ---------------------------------------------------------------------------
 * REFERENCE SOLUTION (Approach A: useDeferredValue)
 * ---------------------------------------------------------------------------
 * How it works:
 * 1. `query` remains urgent state. Typing immediately updates the <input> at 60fps.
 * 2. `deferredQuery` lags behind. React performs an immediate render with the stale
 *    value, and concurrently prepares the new render in the background.
 * 3. `isStale = query !== deferredQuery` gives an instantaneous boolean to dim the UI
 *    or show a pending spinner while the background concurrent render calculates.
 * 4. If the user types another character before the background pass completes, React
 *    abandons (interrupts) the in-progress background render and starts fresh with
 *    the newest character. This is why it never drops keystrokes!
 */
export function SolutionDeferredValue() {
  const [query, setQuery] = useState('');
  
  // ✅ 1. Defer the heavy filter query
  const deferredQuery = useDeferredValue(query);
  
  // ✅ 2. Compute whether the current list is stale
  const isStale = query !== deferredQuery;

  // Filter against deferredQuery instead of urgent query
  const filteredEmployees = MOCK_EMPLOYEES.filter((emp) => {
    if (!deferredQuery.trim()) return true;
    const q = deferredQuery.toLowerCase();
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.role.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q)
    );
  }).slice(0, 300);

  return (
    <div className="challenge-container">
      <div className="controls-panel">
        <label htmlFor="search-input-sol" className="label">
          Search Employees (Optimized with <code>useDeferredValue</code>):
        </label>
        <input
          id="search-input-sol"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Notice how buttery smooth this feels..."
          className="search-input"
          autoComplete="off"
        />
        <div className="status-bar">
          <span>Showing {filteredEmployees.length} records</span>
          {isStale && <span className="stale-badge">⚡ Updating in background...</span>}
        </div>
      </div>

      {/* ✅ 3. Visual feedback: dim stale results while calculating */}
      <div
        className="employee-grid"
        style={{
          opacity: isStale ? 0.5 : 1,
          transition: 'opacity 0.15s ease',
        }}
      >
        {filteredEmployees.map((emp) => (
          <EmployeeCard key={emp.id} employee={emp} />
        ))}
      </div>
    </div>
  );
}

/**
 * ---------------------------------------------------------------------------
 * REFERENCE SOLUTION (Approach B: useTransition)
 * ---------------------------------------------------------------------------
 * When to prefer useTransition:
 * When you control the state setter call and want explicit `isPending` state
 * without having to do manual equality checks (`query !== deferredQuery`).
 */
export function SolutionTransition() {
  const [inputVal, setInputVal] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    // 1. Urgent update: update the input text immediately
    setInputVal(nextVal);

    // 2. Non-urgent update: schedule background concurrent filter
    startTransition(() => {
      setFilterQuery(nextVal);
    });
  };

  const filteredEmployees = MOCK_EMPLOYEES.filter((emp) => {
    if (!filterQuery.trim()) return true;
    const q = filterQuery.toLowerCase();
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.role.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q)
    );
  }).slice(0, 300);

  return (
    <div className="challenge-container">
      <div className="controls-panel">
        <label htmlFor="search-input-trans" className="label">
          Search Employees (Optimized with <code>useTransition</code>):
        </label>
        <input
          id="search-input-trans"
          type="text"
          value={inputVal}
          onChange={handleInputChange}
          placeholder="Notice how buttery smooth this feels..."
          className="search-input"
          autoComplete="off"
        />
        <div className="status-bar">
          <span>Showing {filteredEmployees.length} records</span>
          {isPending && <span className="stale-badge">⚡ Computing transition...</span>}
        </div>
      </div>

      <div
        className="employee-grid"
        style={{
          opacity: isPending ? 0.5 : 1,
          transition: 'opacity 0.15s ease',
        }}
      >
        {filteredEmployees.map((emp) => (
          <EmployeeCard key={emp.id} employee={emp} />
        ))}
      </div>
    </div>
  );
}
