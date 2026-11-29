import { useState, useTransition, memo } from 'react';
import { MOCK_EMPLOYEES, simulateExpensiveComputation, type EmployeeRecord } from './data';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 1.1: JANKY INPUT VS. HEAVY COMPUTATION
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * When you type rapidly into the search input below (try typing "Senior Engineer"
 * or "Alex"), notice how the text input lags, stutters, and feels sluggish.
 * 
 * WHY IS THIS HAPPENING?
 * In standard React, rendering is synchronous and blocking. Because filtering and
 * rendering hundreds of employee cards is computationally expensive, React blocks
 * the main JavaScript thread to render the list before painting the updated text
 * in the <input>. This destroys the user's typing responsiveness.
 * 
 * 🎯 YOUR MISSION:
 * 1. Make the text input feel 100% responsive (instant 60fps typing) regardless
 *    of how heavy the list rendering is.
 * 2. Use Concurrent React primitives:
 *    - Option A: useDeferredValue (ideal when receiving query as a prop or deferring UI)
 *    - Option B: useTransition (ideal when controlling the state setter)
 * 3. Provide visual stale feedback to the user:
 *    - When background rendering is in progress, subtly dim the list (e.g. opacity: 0.6)
 *      or show a non-intrusive badge so the user knows an update is computing.
 * 4. Verify that typing rapidly never drops a keystroke and doesn't freeze the cursor.
 * 
 * 💡 TIPS & CERTIFICATION CHECKPOINTS:
 * - Does useDeferredValue trigger an immediate re-render with the old value first?
 * - How can you check if the deferred value is currently stale? (query !== deferredQuery)
 * - If using useTransition, which update is urgent and which is non-urgent?
 * ---------------------------------------------------------------------------
 */

// Simulated expensive component (common in large data tables, dashboards, charts)
const EmployeeCard = memo(({ employee }: { employee: EmployeeRecord }) => {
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
})

export function Problem() {
  const [query, setQuery] = useState('');
  const [staleQery, setStaleQuery] = useState(query);
  const [isPending, startTransition] = useTransition()

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const currentValue = e.target.value
    setQuery(currentValue)
    startTransition(() => {
      setStaleQuery(currentValue)
    })
  }
  // 🔴 UNOPTIMIZED: Filtering is directly tied to the urgent input value
  const filteredEmployees = MOCK_EMPLOYEES.filter((emp) => {
    if (!staleQery.trim()) return true;
    const q = staleQery.toLowerCase();
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.role.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q)
    );
  }).slice(0, 300); // Limit rendered items to 300 for measurable lag without crashing browser


  return (
    <div className="challenge-container">
      <div className="controls-panel">
        <label htmlFor="search-input" className="label">
          Search Employees (Type quickly to feel the lag):
        </label>
        <input
          id="search-input"
          type="text"
          value={query}
          onChange={handleInput}
          placeholder="Type 'engineer', 'alex', 'design'..."
          className="search-input"
          autoComplete="off"
        />
        <div className="status-bar">
          <span>Showing {filteredEmployees.length} records</span>
          {/* TODO: Add stale/pending visual indicator here */}
          {isPending && <span>Loading...</span>}
        </div>
      </div>

      {/* 🔴 UNOPTIMIZED: List re-renders synchronously on every keystroke */}
      <div className="employee-grid" style={{ opacity: isPending ? 0.6 : 1 }}>
        {filteredEmployees.map((emp) => (
          <EmployeeCard key={emp.id} employee={emp} />
        ))}
      </div>
    </div>
  );
}
