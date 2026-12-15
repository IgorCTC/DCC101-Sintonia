import { useCallback } from 'react';
import { useAppStore } from '../store';
import { fetchProfiles } from '../services/profileApi';
import type { Profile } from '../types/profile';

export function useProfile() {
  const { setProfiles, setActiveProfile, navigate } = useAppStore();

  const loadProfiles = useCallback(async () => {
    try {
      const profiles = await fetchProfiles();
      setProfiles(profiles);
    } catch (err) {
      console.error('[Sintonia] Erro ao carregar perfis:', err);
    }
  }, [setProfiles]);

  const selectProfile = useCallback((profile: Profile) => {
    setActiveProfile(profile);
    navigate('home');            // perfil escolhido → feed
  }, [setActiveProfile, navigate]);;
  
  return { loadProfiles, selectProfile };
}