import { Suspense, use, useState, useTransition } from 'react';
import {
  getTabData,
  type OverviewData,
  type TeamMember,
  type ActivityLog,
  preloadTabData,
} from './api';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 1.3: TAB TRANSITIONS & "THE FLASH OF FALLBACK"
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * Click between the "Overview", "Team Members", and "Activity Logs" tabs below.
 * Notice the jarring user experience:
 * 1. The moment you click a new tab, the ENTIRE dashboard disappears!
 * 2. A blank loading skeleton flashes on the screen for up to 1 full second.
 * 3. The tab buttons give no indication that a background request is in flight.
 * 
 * WHY IS THIS HAPPENING?
 * In React without transitions, state updates (`setActiveTab`) are treated as
 * URGENT. React tries to immediately switch to the new tab component.
 * Because the new tab's async data is still fetching, the component suspends.
 * React has no choice but to unmount the current screen and show the nearest
 * <Suspense fallback={...}>!
 * 
 * 🎯 YOUR MISSION:
 * 1. Eliminate the "Flash of Fallback" using `useTransition` / `startTransition`.
 *    - When switching tabs, the CURRENT tab MUST remain visible and interactive
 *      until the next tab has fully finished loading!
 * 2. Visual Pending State:
 *    - Give the user clear feedback that navigation is happening (e.g. show a
 *      spinner/badge on the pending tab button, and subtly dim the current content).
 * 3. Granular Nested Suspense:
 *    - In `OverviewTab`, display the header stats immediately, while wrapping
 *      the heavy weekly chart inside its own independent <Suspense> boundary.
 * 4. Senior Bonus (Resource Preloading):
 *    - Preload tab data on hover (`onMouseEnter`) so clicking feels instantaneous!
 * ---------------------------------------------------------------------------
 */

type TabKey = 'overview' | 'team' | 'logs';

function OverviewTab() {
  const data = use(getTabData<OverviewData>('overview'));

  return (
    <div className="tab-content">
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Total Revenue</span>
          <strong className="metric-value">{data.revenue}</strong>
        </div>
        <div className="metric-card">
          <span className="metric-label">Active Users</span>
          <strong className="metric-value">{data.activeUsers.toLocaleString()}</strong>
        </div>
        <div className="metric-card">
          <span className="metric-label">Platform Uptime</span>
          <strong className="metric-value">{data.uptime}</strong>
        </div>
        <div className="metric-card">
          <span className="metric-label">Conversion Rate</span>
          <strong className="metric-value">{data.conversionRate}</strong>
        </div>
      </div>

      <div className="chart-card">
        <h4>Weekly Revenue Trend</h4>
        <div className="bar-chart">
          {data.charts.map((bar) => (
            <div key={bar.label} className="bar-col">
              <div className="bar-fill" style={{ height: `${bar.value}%` }} />
              <span className="bar-label">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TeamTab() {
  const team = use(getTabData<TeamMember[]>('team'));

  return (
    <div className="tab-content">
      <h4>Engineering Team ({team.length} members)</h4>
      <div className="team-list">
        {team.map((member) => (
          <div key={member.id} className="team-row">
            <div>
              <strong>{member.name}</strong>
              <p className="team-role">{member.role}</p>
            </div>
            <span className={`status-pill status-${member.status.toLowerCase().replace(' ', '-')}`}>
              {member.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LogsTab() {
  const logs = use(getTabData<ActivityLog[]>('logs'));

  return (
    <div className="tab-content">
      <h4>System Activity Logs</h4>
      <div className="logs-list">
        {logs.map((log) => (
          <div key={log.id} className={`log-entry severity-${log.severity}`}>
            <span className="log-badge">{log.severity.toUpperCase()}</span>
            <div style={{ flex: 1 }}>
              <p className="log-action">{log.action}</p>
              <small className="log-meta">By {log.actor} • {log.timestamp}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const Tab = ({ title, tab, activeTab, isPending, onClick }: { title: string, tab: TabKey, activeTab: string, isPending: boolean, onClick: (tab: TabKey) => void }) => {
  const active = tab === activeTab
  const isLoading = isPending && active;
  return <button
    className={`tab-btn ${active ? 'active' : ''}`}
    onClick={() => onClick(tab)}
    onMouseEnter={() => preloadTabData(tab)}
  >
    {isLoading ? title + '...' : title}
  </button>
}

export function Problem() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [staleTab, setStaleTab] = useState<TabKey>(activeTab);
  const [isPending, startTransition] = useTransition();

  // 🔴 UNOPTIMIZED: Urgent state update causes immediate fallback flash!
  const handleTabClick = (tab: TabKey) => {
    setActiveTab(tab);
    startTransition(() => {
      setStaleTab(tab);
    })
  };

  return (
    <div className="challenge-container">
      <div className="controls-panel">
        <div className="tab-bar">
          <Tab title={'📊 Overview'} tab='overview' activeTab={activeTab} isPending={isPending} onClick={handleTabClick} />
          <Tab title={'👥 Team Members'} tab='team' activeTab={activeTab} isPending={isPending} onClick={handleTabClick} />
          <Tab title={'📜 Activity Logs'} tab='logs' activeTab={activeTab} isPending={isPending} onClick={handleTabClick} />
        </div>
      </div>

      {/* 🔴 UNOPTIMIZED: Monolithic Suspense destroys entire active view */}
      <div style={{ opacity: isPending ? 0.5 : 1 }}>

        <Suspense fallback={<div className="full-tab-fallback">⏳ Loading entire view via Suspense...</div>}>
          {staleTab === 'overview' && <OverviewTab />}
          {staleTab === 'team' && <TeamTab />}
          {staleTab === 'logs' && <LogsTab />}
        </Suspense>
      </div>
    </div>
  );
}
