import { useSyncExternalStore } from 'react';

// shortcut: the photo lives in memory for this app session only; persisting it needs a storage
// bucket (or AsyncStorage + file copy). Upgrade when profile photos must survive a restart.
let uri: string | null = null;
const listeners = new Set<() => void>();

export function setProfilePhoto(next: string | null) {
  uri = next;
  listeners.forEach((l) => l());
}

export function useProfilePhoto() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => uri
  );
}
