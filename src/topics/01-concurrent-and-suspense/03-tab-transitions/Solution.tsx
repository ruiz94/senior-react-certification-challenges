import { Suspense, use, useState, useTransition } from 'react';
import {
  getTabData,
  preloadTabData,
  type OverviewData,
  type TeamMember,
  type ActivityLog,
} from './api';

type TabKey = 'overview' | 'team' | 'logs';

/**
 * ---------------------------------------------------------------------------
 * GRANULAR SUSPENSE PATTERN:
 * Split fast-rendering shell components from slow widgets.
 * ---------------------------------------------------------------------------
 */
function WeeklyChartWidget() {
  const data = use(getTabData<OverviewData>('overview'));

  return (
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
  );
}

function OverviewTab() {
  const data = use(getTabData<OverviewData>('overview'));

  return (
    <div className="tab-content">
      {/* 1. Fast Shell: Top KPI metrics */}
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

      {/* 2. Granular Nested Suspense for heavier chart widget */}
      <Suspense fallback={<div className="widget-skeleton">📊 Loading chart analytics...</div>}>
        <WeeklyChartWidget />
      </Suspense>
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

export function Solution() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [pendingTab, setPendingTab] = useState<TabKey | null>(null);
  const [isPending, startTransition] = useTransition();

  // ✅ OPTIMIZED: Wrap tab navigation in startTransition to eliminate fallback flash!
  const handleTabClick = (tab: TabKey) => {
    if (tab === activeTab) return;

    setPendingTab(tab);
    startTransition(() => {
      setActiveTab(tab);
      setPendingTab(null);
    });
  };

  // ✅ SENIOR BONUS: Preload resource on hover so navigation feels instant
  const handleTabHover = (tab: TabKey) => {
    preloadTabData(tab);
  };

  return (
    <div className="challenge-container">
      <div className="controls-panel">
        <div className="tab-bar">
          <button
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => handleTabClick('overview')}
            onMouseEnter={() => handleTabHover('overview')}
          >
            📊 Overview
            {pendingTab === 'overview' && <span className="tab-spinner">⏳</span>}
          </button>
          <button
            className={`tab-btn ${activeTab === 'team' ? 'active' : ''}`}
            onClick={() => handleTabClick('team')}
            onMouseEnter={() => handleTabHover('team')}
          >
            👥 Team Members
            {pendingTab === 'team' && <span className="tab-spinner">⏳</span>}
          </button>
          <button
            className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => handleTabClick('logs')}
            onMouseEnter={() => handleTabHover('logs')}
          >
            📜 Activity Logs
            {pendingTab === 'logs' && <span className="tab-spinner">⏳</span>}
          </button>
        </div>

        {isPending && (
          <div className="top-progress-bar">
            <div className="progress-indicator" />
          </div>
        )}
      </div>

      {/* ✅ OPTIMIZED: Stale tab remains visible & interactive while the next tab loads in background */}
      <div
        className="tab-viewport"
        style={{
          opacity: isPending ? 0.6 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
        <Suspense fallback={<div className="full-tab-fallback">⏳ Preparing new tab view...</div>}>
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'team' && <TeamTab />}
          {activeTab === 'logs' && <LogsTab />}
        </Suspense>
      </div>
    </div>
  );
}
