import { useCallback } from 'react';
import { useAppStore } from '../store';
import { fetchProfiles } from '../services/profileApi';
import type { Profile } from '../types/profile';

export function useProfile() {
  const setProfiles = useAppStore((s) => s.setProfiles);
  const setActiveProfile = useAppStore((s) => s.setActiveProfile);
  const navigate = useAppStore((s) => s.navigate);

  const loadProfiles = useCallback(async () => {
    try {
      const profiles = await fetchProfiles();
      if (profiles.length > 0) setProfiles(profiles);
    } catch {
      console.warn('[Sintonia] API de perfis indisponível — usando perfis locais.');
    }
  }, [setProfiles]);

  const selectProfile = useCallback(
    (profile: Profile) => {
      setActiveProfile(profile);
      navigate('home');
    },
    [setActiveProfile, navigate],
  );

  return { loadProfiles, selectProfile };
}