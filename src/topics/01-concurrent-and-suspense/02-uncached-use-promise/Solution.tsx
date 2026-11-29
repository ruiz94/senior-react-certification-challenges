import { Suspense, use, useState, useEffect, startTransition } from 'react';
import {
  fetchUserData,
  fetchUserPermissions,
  networkRequestCount,
  subscribeToRequestCount,
  type UserProfileData,
  type UserPermissions,
} from './api';

/**
 * ---------------------------------------------------------------------------
 * PROMISE CACHE LAYER (Suspense Resource Pattern)
 * ---------------------------------------------------------------------------
 * In React 19, `use(promise)` expects a stable, cached Promise.
 * 
 * In frameworks like Next.js, this is handled by React's `cache()` or `fetch` caching.
 * In client-side code, we maintain a stable Map or store of Promises by key.
 */
const userCache = new Map<string, Promise<UserProfileData>>();
const permissionsCache = new Map<string, Promise<UserPermissions>>();

function getUser(userId: string): Promise<UserProfileData> {
  if (!userCache.has(userId)) {
    userCache.set(userId, fetchUserData(userId));
  }
  return userCache.get(userId)!;
}

function getPermissions(userId: string): Promise<UserPermissions> {
  if (!permissionsCache.has(userId)) {
    permissionsCache.set(userId, fetchUserPermissions(userId));
  }
  return permissionsCache.get(userId)!;
}

function invalidateUser(userId: string) {
  userCache.delete(userId);
  permissionsCache.delete(userId);
}

function PermissionsBadge({ userId }: { userId: string }) {
  // ✅ Cached promise: re-renders reuse the resolved promise instance
  const permissions = use(getPermissions(userId));

  return (
    <div className="permissions-box">
      <h5>Permissions (Tier: {permissions.tier})</h5>
      <ul>
        <li>Can Edit: {permissions.canEdit ? '✅' : '❌'}</li>
        <li>Can Deploy: {permissions.canDeploy ? '✅' : '❌'}</li>
        <li>Can Delete: {permissions.canDelete ? '✅' : '❌'}</li>
      </ul>
    </div>
  );
}

function UserCard({ userId, showPermissions }: { userId: string; showPermissions: boolean }) {
  // ✅ 1. Stable Cached Promise:
  // When this suspends and resumes, it reads the EXACT same resolved Promise!
  const user = use(getUser(userId));

  // ✅ 2. Conditional use():
  // In React 19, use() CAN be called conditionally inside an if statement!
  let permissionsNode = null;
  if (showPermissions) {
    // Unlike standard hooks (useState, useEffect), use() does NOT violate hook rules inside conditionals!
    permissionsNode = (
      <Suspense fallback={<p className="loading-text">Loading permissions...</p>}>
        <PermissionsBadge userId={userId} />
      </Suspense>
    );
  }

  return (
    <div className="profile-card">
      <div className="profile-header">
        <span className="profile-avatar">{user.avatar}</span>
        <div>
          <h3>{user.name}</h3>
          <p className="profile-role">{user.role}</p>
          <p className="profile-email">{user.email}</p>
        </div>
      </div>

      {permissionsNode}
    </div>
  );
}

export function Solution() {
  const [selectedUserId, setSelectedUserId] = useState('user-1');
  const [showPermissions, setShowPermissions] = useState(false);
  const [requestCount, setRequestCount] = useState(networkRequestCount);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    return subscribeToRequestCount(setRequestCount);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    // Invalidate cached promises
    invalidateUser(selectedUserId);

    // Trigger re-fetch wrapped in transition to prevent fallback flashing
    startTransition(() => {
      // Re-prime the cache with a fresh promise
      getUser(selectedUserId);
      if (showPermissions) {
        getPermissions(selectedUserId);
      }
      setIsRefreshing(false);
    });
  };

  return (
    <div className="challenge-container">
      <div className="controls-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4>User Directory (Optimized React 19 <code>use()</code> Caching)</h4>
          <button
            className="nav-tab"
            onClick={handleRefresh}
            disabled={isRefreshing}
            style={{ fontWeight: 600 }}
          >
            🔄 Invalidate & Refresh
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <button
            className={`nav-tab ${selectedUserId === 'user-1' ? 'active' : ''}`}
            onClick={() => setSelectedUserId('user-1')}
          >
            User 1 (Elena)
          </button>
          <button
            className={`nav-tab ${selectedUserId === 'user-2' ? 'active' : ''}`}
            onClick={() => setSelectedUserId('user-2')}
          >
            User 2 (Marcus)
          </button>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginLeft: 'auto' }}>
            <input
              type="checkbox"
              checked={showPermissions}
              onChange={(e) => setShowPermissions(e.target.checked)}
            />
            Show Permissions (Conditional Fetch)
          </label>
        </div>

        <div className="status-bar" style={{ marginTop: '1rem' }}>
          <span>
            Network Requests Dispatched: <strong style={{ color: '#10b981' }}>{requestCount}</strong> (1 per user/resource!)
          </span>
          {isRefreshing && <span className="stale-badge">Refreshing data...</span>}
        </div>
      </div>

      <Suspense fallback={<div className="loading-card">⏳ Loading user profile via Suspense...</div>}>
        <UserCard userId={selectedUserId} showPermissions={showPermissions} />
      </Suspense>
    </div>
  );
}
