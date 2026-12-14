import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'campusconnect_saved_opportunities_v1';

export function useSavedOpportunities() {
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors in restricted browser modes
    }
  }, [savedIds]);

  const toggleSave = useCallback((id) => {
    let added = false;
    setSavedIds((prev) => {
      if (prev.includes(id)) {
        added = false;
        return prev.filter((item) => item !== id);
      }
      added = true;
      return [...prev, id];
    });
    return added;
  }, []);

  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds]);

  return { savedIds, toggleSave, isSaved };
}
