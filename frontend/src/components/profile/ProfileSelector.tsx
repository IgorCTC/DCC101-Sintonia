import { useAppStore } from '../../store';
import { useProfile } from '../../hooks/useProfile';
import { Focusable } from '../navigation/Focusable';

export function ProfileSelector() {
  const { profiles, activeProfile } = useAppStore();
  const { selectProfile } = useProfile();

  return (
    <div className="flex gap-4 justify-center py-8">
      {profiles.map((profile) => (
        <Focusable
          key={profile.id}
          onActivate={() => selectProfile(profile)}
          className={`p-4 rounded-xl border-2 ${activeProfile?.id === profile.id ? 'border-blue-500' : 'border-transparent'}`}
        >
          <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center text-3xl">
            👤
          </div>
          <p className="text-white text-center mt-2 text-sm">{profile.name}</p>
        </Focusable>
      ))}
    </div>
  );
}