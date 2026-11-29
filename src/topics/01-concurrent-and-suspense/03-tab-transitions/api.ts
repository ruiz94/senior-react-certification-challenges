export interface OverviewData {
  revenue: string;
  activeUsers: number;
  uptime: string;
  conversionRate: string;
  charts: { label: string; value: number }[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  status: 'Online' | 'In Meeting' | 'Offline';
}

export interface ActivityLog {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
}

// Simulated data loaders with realistic network delays
export function fetchOverview(): Promise<OverviewData> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        revenue: '$148,290',
        activeUsers: 3420,
        uptime: '99.98%',
        conversionRate: '4.82%',
        charts: [
          { label: 'Mon', value: 45 },
          { label: 'Tue', value: 72 },
          { label: 'Wed', value: 88 },
          { label: 'Thu', value: 65 },
          { label: 'Fri', value: 95 },
          { label: 'Sat', value: 40 },
          { label: 'Sun', value: 60 },
        ],
      });
    }, 400);
  });
}

export function fetchTeam(): Promise<TeamMember[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: '1', name: 'Elena Rostova', role: 'Staff Frontend Architect', status: 'Online' },
        { id: '2', name: 'Marcus Chen', role: 'VP of Engineering', status: 'In Meeting' },
        { id: '3', name: 'Aaliyah Patel', role: 'Principal Designer', status: 'Online' },
        { id: '4', name: 'Devon Vance', role: 'DevOps Lead', status: 'Offline' },
        { id: '5', name: 'Sarah Connor', role: 'Security Architect', status: 'Online' },
      ]);
    }, 800);
  });
}

export function fetchActivityLogs(): Promise<ActivityLog[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 'log-1', action: 'Production deploy v2.14.0', actor: 'Devon Vance', timestamp: '12 mins ago', severity: 'info' },
        { id: 'log-2', action: 'Failed auth attempt (IP: 198.51.100.4)', actor: 'System Guard', timestamp: '24 mins ago', severity: 'warning' },
        { id: 'log-3', action: 'Database schema migration completed', actor: 'Marcus Chen', timestamp: '1 hour ago', severity: 'info' },
        { id: 'log-4', action: 'High memory threshold alert (>92%)', actor: 'CloudWatch Agent', timestamp: '3 hours ago', severity: 'critical' },
      ]);
    }, 1000);
  });
}

// Stable Promise cache for tab data
const tabCache = new Map<string, Promise<unknown>>();

export function getTabData<T>(key: 'overview' | 'team' | 'logs'): Promise<T> {
  if (!tabCache.has(key)) {
    let promise: Promise<unknown>;
    if (key === 'overview') promise = fetchOverview();
    else if (key === 'team') promise = fetchTeam();
    else promise = fetchActivityLogs();
    tabCache.set(key, promise);
  }
  return tabCache.get(key) as Promise<T>;
}

export function preloadTabData(key: 'overview' | 'team' | 'logs') {
  getTabData(key);
}
