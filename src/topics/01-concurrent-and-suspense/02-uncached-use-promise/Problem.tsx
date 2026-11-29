import { Suspense, use, useState, useEffect, useTransition } from 'react';
import {
  fetchUserData,
  fetchUserPermissions,
  networkRequestCount,
  subscribeToRequestCount,
  resetRequestCounter,
  type UserProfileData,
  type UserPermissions,
} from './api';

/**
 * ---------------------------------------------------------------------------
 * CHALLENGE 1.2: THE UNCACHED use(Promise) INFINITE LOOP TRAP
 * ---------------------------------------------------------------------------
 * 
 * 🔴 THE PROBLEM:
 * When you view this component, look at the "Network Requests" badge.
 * Notice that it rapidly climbs (1, 2, 3, 4, 5...) and the component NEVER
 * finishes loading! It is trapped in an infinite re-render & re-suspension loop.
 * 
 * WHY IS THIS HAPPENING?
 * In React 19, `use(promise)` unwraps a Promise directly during render.
 * When the Promise is pending, React suspends the component and shows the <Suspense>
 * fallback.
 * 
 * When the Promise resolves, React discards the suspended attempt and RETRIES
 * rendering the component from scratch!
 * Because `fetchUserData(userId)` is called inline inside the component body,
 * it creates a BRAND NEW Promise instance on every single render pass.
 * React sees a new, unresolved Promise, suspends again, retries again, and gets
 * stuck in an endless loop!
 * 
 * 🎯 YOUR MISSION:
 * 1. Stop the infinite loop by implementing a stable Promise cache.
 *    (Hint: React 19 expects promises passed to use() to be cached across renders).
 * 2. Unpack `user` using `use(cachedUserPromise)`.
 * 3. Leverage React 19's superpower: Unlike normal hooks, `use()` CAN be called
 *    conditionally!
 *    - When `showPermissions` is true, conditionally call `use(cachedPermissionsPromise)`.
 *    - When `showPermissions` is false, do NOT fetch or unwrap permissions!
 * 4. Add a "Refresh / Invalidate" button that forces a fresh data fetch without
 *    re-triggering an infinite loop.
 * ---------------------------------------------------------------------------
 */

// Safety circuit breaker to prevent tab freeze in development
const MAX_REQUESTS = 15;
const cachedPermissionsPromise: Map<string, Promise<UserPermissions>> = new Map();
const cachedUserPromise: Map<string, Promise<UserProfileData>> = new Map();

const invalidate = (userId: string) => {
  cachedPermissionsPromise.delete(userId);
  cachedUserPromise.delete(userId);
}

const getUserPermissions = (userId: string): Promise<UserPermissions> => {
  if (cachedPermissionsPromise.has(userId)) {
    return cachedPermissionsPromise.get(userId)!;
  }
  const permissions = fetchUserPermissions(userId);
  cachedPermissionsPromise.set(userId, permissions);
  return permissions;
}

const getUserProfile = (userId: string): Promise<UserProfileData> => {
  if (cachedUserPromise.has(userId)) {
    return cachedUserPromise.get(userId)!;
  }
  const user = fetchUserData(userId);
  cachedUserPromise.set(userId, user);
  return user;
}

function PermissionsBadge({ userId }: { userId: string }) {
  // 🔴 BUG: Uncached promise creates infinite loop
  const permissions: UserPermissions = use(getUserPermissions(userId));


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
  // 🔴 BUG: Calling fetchUserData inline creates a new Promise every render pass!
  // React suspends -> Promise resolves -> React retries render -> new Promise created -> suspends again!
  const user: UserProfileData = use(getUserProfile(userId));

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

      {showPermissions && (
        <Suspense fallback={<p className="loading-text">Loading permissions...</p>}>
          <PermissionsBadge userId={userId} />
        </Suspense>
      )}
    </div>
  );
}

export function Problem() {
  const [selectedUserId, setSelectedUserId] = useState('user-1');
  const [showPermissions, setShowPermissions] = useState(false);
  const [requestCount, setRequestCount] = useState(networkRequestCount);
  const [refetchKey, setRefetchKey] = useState(0);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    return subscribeToRequestCount(setRequestCount);
  }, []);

  const handleRefetch = () => {
    console.log('handleRefetch')
    invalidate(selectedUserId);
    startTransition(() => {
      setRefetchKey(prev => prev + 1);
    })
  }

  const handleReset = () => {
    resetRequestCounter();
  };

  const handleSelectUser = (id: string) => {
    startTransition(() => {
      setSelectedUserId(id);
    });
  };

  const isInfiniteLoop = requestCount >= MAX_REQUESTS;

  return (
    <div className="challenge-container">
      <div className="controls-panel">
        <button className="nav-tab" onClick={handleRefetch} disabled={isPending}>
          {isPending ? 'Refreshing...' : '🔄 Refetch User'}
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4>User Directory (React 19 <code>use()</code> Data Fetching)</h4>
          <button className="nav-tab" onClick={handleReset}>
            Reset Request Counter
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <button
            className={`nav-tab ${selectedUserId === 'user-1' ? 'active' : ''}`}
            onClick={() => handleSelectUser('user-1')}
          >
            User 1 (Elena)
          </button>
          <button
            className={`nav-tab ${selectedUserId === 'user-2' ? 'active' : ''}`}
            onClick={() => handleSelectUser('user-2')}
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
            Network Requests Dispatched:{' '}
            <strong style={{ color: requestCount > 5 ? '#ef4444' : '#10b981' }}>
              {requestCount}
            </strong>
          </span>
          {isInfiniteLoop && (
            <span className="stale-badge" style={{ background: '#fee2e2', color: '#991b1b' }}>
              ⚠️ Infinite Loop Halted! (Hit {MAX_REQUESTS} requests limit)
            </span>
          )}
        </div>
      </div>

      {isInfiniteLoop ? (
        <div className="sidebar-card" style={{ border: '2px solid #ef4444', background: '#fff1f2' }}>
          <h3 style={{ color: '#b91c1c' }}>🚨 Infinite Render Loop Detected</h3>
          <p style={{ color: '#7f1d1d' }}>
            Every time React retried rendering <code>UserCard</code>, a brand-new Promise instance was
            created by <code>fetchUserData()</code>. React detected an uncached Promise, suspended, and restarted
            endlessly.
          </p>
          <p style={{ marginTop: '0.5rem', color: '#7f1d1d' }}>
            <strong>Your task:</strong> Cache the promise so sequential re-renders reuse the same Promise instance!
          </p>
        </div>
      ) : (
        <div style={{ opacity: isPending ? 0.6 : 1, transition: 'opacity 0.2s ease' }}>
          <Suspense fallback={<div className="loading-card">⏳ Loading user profile via Suspense...</div>}>
            <UserCard key={`${selectedUserId}-${refetchKey}`} userId={selectedUserId} showPermissions={showPermissions} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
