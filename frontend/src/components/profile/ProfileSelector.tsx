import { useAppStore } from '../../store';
import { useProfile } from '../../hooks/useProfile';
import { Focusable } from '../navigation/Focusable';
import { MOOD_META } from '../ui/moods';
import { IconPencil, IconPlus } from '../ui/icons';
import { avatarGradient, initials } from '../../utils/palette';

export function ProfileSelector({ editMode }: { editMode: boolean }) {
  const profiles = useAppStore((s) => s.profiles);
  const activeProfile = useAppStore((s) => s.activeProfile);
  const setEditing = useAppStore((s) => s.setEditing);
  const { selectProfile } = useProfile();

  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:gap-7">
      {profiles.map((p, i) => {
        const meta = MOOD_META[p.preferredMood];
        return (
          <Focusable
            key={p.id}
            onActivate={() => (editMode ? setEditing(p) : selectProfile(p))}
            ariaLabel={editMode ? `Editar ${p.name}` : `Assistir como ${p.name}`}
            className="group flex animate-fade-up flex-col items-center gap-4 rounded-3xl border border-white/10 bg-night-800/70 p-6 pt-8 hover:border-white/25 hover:bg-night-700/70"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            {editMode && (
              <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-onair-500 text-night-950">
                <IconPencil className="h-4 w-4" />
              </span>
            )}
            {activeProfile?.id === p.id && !editMode && (
              <span className="chip absolute left-3 top-3 border border-ok-400/40 bg-ok-500/15 text-ok-300">
                Ativo
              </span>
            )}
            <span
              className="flex h-24 w-24 items-center justify-center rounded-full font-display text-3xl font-extrabold text-white ring-2 ring-white/20 transition group-hover:ring-signal-400/60"
              style={{ background: avatarGradient(p), textShadow: '0 2px 10px rgba(4,6,13,.55)' }}
            >
              {initials(p.name)}
            </span>
            <span className="font-display text-lg font-bold">{p.name}</span>
            <span className="flex items-center gap-2 text-xs text-mist-500">
              <meta.Icon className="h-3.5 w-3.5 text-signal-400" />
              {meta.label}
              {p.favoriteGenres[0] && <> · <span className="capitalize">{p.favoriteGenres[0]}</span></>}
            </span>
          </Focusable>
        );
      })}
      <Focusable
        onActivate={() => setEditing('new')}
        className="flex min-h-[220px] animate-fade-up flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-white/15 p-6 hover:border-signal-400/60 hover:bg-signal-500/5"
        style={{ animationDelay: `${profiles.length * 70}ms` }}
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-signal-400/50 bg-signal-500/10 text-signal-300">
          <IconPlus className="h-7 w-7" />
        </span>
        <span className="font-display font-bold text-mist-300">Adicionar perfil</span>
      </Focusable>
    </div>
  );
}