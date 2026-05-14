import { useLocalStorage } from './useLocalStorage';
import { useCallback, useMemo } from 'react';

const DEFAULTS = {
  interests: ['outdoor'],
  aqiSensitivity: 'medium',
  commuteMinutes: 30,
  alertSensitivity: 'balanced',
};

/**
 * User modeling (local-first). Extend later with authenticated profiles.
 */
export function useUserPreferences() {
  const [preferences, setPreferences] = useLocalStorage(
    'iwdp_user_preferences',
    DEFAULTS,
  );

  const setInterests = useCallback((interests) => {
    setPreferences((p) => ({ ...p, interests }));
  }, [setPreferences]);

  const setAqiSensitivity = useCallback((aqiSensitivity) => {
    setPreferences((p) => ({ ...p, aqiSensitivity }));
  }, [setPreferences]);

  const setCommuteMinutes = useCallback((commuteMinutes) => {
    setPreferences((p) => ({ ...p, commuteMinutes: Number(commuteMinutes) || 0 }));
  }, [setPreferences]);

  const setAlertSensitivity = useCallback((alertSensitivity) => {
    setPreferences((p) => ({ ...p, alertSensitivity }));
  }, [setPreferences]);

  const toggleInterest = useCallback((id) => {
    setPreferences((p) => {
      const set = new Set(p.interests || []);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...p, interests: Array.from(set) };
    });
  }, [setPreferences]);

  const merged = useMemo(
    () => ({ ...DEFAULTS, ...preferences }),
    [preferences],
  );

  return {
    preferences: merged,
    setPreferences,
    setInterests,
    setAqiSensitivity,
    setCommuteMinutes,
    setAlertSensitivity,
    toggleInterest,
  };
}
