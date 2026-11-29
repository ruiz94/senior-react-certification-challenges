export interface UserProfileData {
  id: string;
  name: string;
  role: string;
  avatar: string;
  email: string;
}

export interface UserPermissions {
  canEdit: boolean;
  canDeploy: boolean;
  canDelete: boolean;
  tier: 'Admin' | 'Member' | 'Guest';
}

// Request counter to visually demonstrate infinite request loops
export let networkRequestCount = 0;
const listeners = new Set<(count: number) => void>();

export function subscribeToRequestCount(callback: (count: number) => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function notifyListeners() {
  // Defer notification so we don't trigger setState during another component's render phase
  queueMicrotask(() => {
    listeners.forEach((cb) => cb(networkRequestCount));
  });
}

export function resetRequestCounter() {
  networkRequestCount = 0;
  notifyListeners();
}

/**
 * Mock API that simulates fetching user details with an 800ms network delay.
 * Every time this function is called, it creates a BRAND NEW Promise instance.
 */
export function fetchUserData(userId: string): Promise<UserProfileData> {
  networkRequestCount++;
  notifyListeners();

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: userId,
        name: userId === 'user-1' ? 'Elena Rostova' : 'Marcus Chen',
        role: userId === 'user-1' ? 'Staff Frontend Architect' : 'VP of Engineering',
        email: userId === 'user-1' ? 'elena.rostova@acme.dev' : 'marcus.chen@acme.dev',
        avatar: userId === 'user-1' ? '👩‍💻' : '👨‍💼',
      });
    }, 800);
  });
}

/**
 * Mock API that simulates fetching user permissions (400ms delay).
 */
export function fetchUserPermissions(userId: string): Promise<UserPermissions> {
  networkRequestCount++;
  notifyListeners();

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        canEdit: true,
        canDeploy: userId === 'user-1',
        canDelete: false,
        tier: userId === 'user-1' ? 'Admin' : 'Member',
      });
    }, 400);
  });
}
