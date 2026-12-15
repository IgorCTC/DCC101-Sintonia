import { useEffect } from 'react';
import { ProfileSelector } from '../components/profile/ProfileSelector';
import { useProfile } from '../hooks/useProfile';

export function Profiles() {
  const { loadProfiles } = useProfile();

  useEffect(() => {
    loadProfiles();
  }, []);

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen">
      <h2 className="text-white text-3xl font-bold mb-8">Quem está assistindo?</h2>
      <ProfileSelector />
    </div>
  );
}