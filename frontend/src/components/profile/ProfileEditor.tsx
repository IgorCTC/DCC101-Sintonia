import { useRef, useState } from 'react';
import { useAppStore } from '../../store';
import { Focusable } from '../navigation/Focusable';
import { IconX, IconCheck, IconTrash, IconMinus, IconPlus } from '../ui/icons';
import { MOOD_META, MOOD_LIST } from '../ui/moods';
import { GENRES, AGE_STEPS, ageLabel } from '../../utils/profileOptions';
import { AVATAR_GRADIENTS, avatarGradient, initials, hashId } from '../../utils/palette';
import type { Profile } from '../../types/profile';
import type { Mood } from '../../types/content';

export function ProfileEditor({ profile }: { profile: Profile | null }) {
  const setEditing = useAppStore((s) => s.setEditing);
  const addProfile = useAppStore((s) => s.addProfile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const removeProfile = useAppStore((s) => s.removeProfile);
  const profilesCount = useAppStore((s) => s.profiles.length);

  const [name, setName] = useState(profile?.name ?? '');
  const [hue, setHue] = useState(profile?.avatarHue ?? hashId(String(Date.now())) % AVATAR_GRADIENTS.length);
  const [genres, setGenres] = useState<string[]>(profile?.favoriteGenres ?? []);
  const [mood, setMood] = useState<Mood>(profile?.preferredMood ?? 'neutro');
  const [ageIdx, setAgeIdx] = useState(() => {
    const i = AGE_STEPS.indexOf(profile?.ageRatingLimit ?? 12);
    return i >= 0 ? i : 2;
  });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const genresRef = useRef<HTMLDivElement>(null);

  const valid = name.trim().length > 0;

  const save = () => {
    if (!valid) return;
    const base = {
      name: name.trim(),
      favoriteGenres: genres,
      preferredMood: mood,
      ageRatingLimit: AGE_STEPS[ageIdx],
      avatarHue: hue,
    };
    if (profile) updateProfile({ ...profile, ...base });
    else addProfile({ id: `p-${Date.now().toString(36)}`, ...base });
    setEditing(null);
  };

  const del = () => {
    if (!profile) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    removeProfile(profile.id);
    setEditing(null);
  };

  const toggleGenre = (g: string) =>
    setGenres((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]));

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="panel mx-auto max-w-3xl animate-pop p-7 sm:p-9">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] text-mist-500">PERFIL</p>
          <h2 className="mt-1 font-display text-2xl font-bold">
            {profile ? `Editar ${profile.name}` : 'Novo perfil'}
          </h2>
        </div>
        <Focusable
          ariaLabel="Fechar editor"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 hover:bg-white/10"
          onActivate={() => setEditing(null)}
        >
          <IconX className="h-5 w-5" />
        </Focusable>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-6">
        <span
          className="flex h-20 w-20 items-center justify-center rounded-full font-display text-2xl font-extrabold text-white ring-2 ring-white/20"
          style={{ background: avatarGradient({ id: profile?.id ?? 'novo', avatarHue: hue }), textShadow: '0 2px 10px rgba(4,6,13,.55)' }}
        >
          {initials(name || '?')}
        </span>
        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] text-mist-500">COR DO AVATAR</p>
          <div className="mt-2 flex gap-2">
            {AVATAR_GRADIENTS.map(([a, b], i) => (
              <Focusable
                key={i}
                ariaLabel={`Cor ${i + 1}`}
                onActivate={() => setHue(i)}
                className={`h-9 w-9 rounded-full border-2 ${hue === i ? 'border-white' : 'border-transparent opacity-70 hover:opacity-100'}`}
                style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="profile-name" className="text-[11px] font-bold tracking-[0.22em] text-mist-500">
          NOME
        </label>
        <input
          id="profile-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          autoFocus
          placeholder="Como devemos chamar você?"
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              genresRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
            }
          }}
          className="mt-2 w-full rounded-2xl border border-white/15 bg-night-900/80 px-5 py-3.5 text-xl font-semibold outline-none transition placeholder:text-mist-700 focus:border-signal-400 focus:ring-2 focus:ring-signal-400/30"
        />
      </div>

      <div className="mt-6">
        <p className="text-[11px] font-bold tracking-[0.22em] text-mist-500">GÊNEROS FAVORITOS</p>
        <div ref={genresRef} className="mt-2.5 flex flex-wrap gap-2">
          {GENRES.map((g) => {
            const on = genres.includes(g);
            return (
              <Focusable
                key={g}
                onActivate={() => toggleGenre(g)}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold capitalize transition ${
                  on
                    ? 'border-signal-400/70 bg-signal-500/15 text-signal-300'
                    : 'border-white/10 bg-night-900/60 text-mist-500 hover:border-white/30'
                }`}
              >
                {on && <IconCheck className="h-3.5 w-3.5" />}
                {g}
              </Focusable>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <p className="text-[11px] font-bold tracking-[0.22em] text-mist-500">HUMOR PREFERIDO</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {MOOD_LIST.map((m) => {
            const meta = MOOD_META[m];
            const on = mood === m;
            return (
              <Focusable
                key={m}
                onActivate={() => setMood(m)}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  on ? 'border-transparent text-night-950' : 'border-white/10 bg-night-900/60 text-mist-500 hover:border-white/30'
                }`}
                style={on ? { background: 'linear-gradient(92deg, #38E8FF, #FF5FB0)' } : undefined}
              >
                <meta.Icon className="h-4 w-4" />
                {meta.label}
              </Focusable>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <p className="text-[11px] font-bold tracking-[0.22em] text-mist-500">CLASSIFICAÇÃO MÁXIMA</p>
        <div className="mt-2.5 flex items-center gap-4">
          <Focusable
            ariaLabel="Diminuir classificação"
            onActivate={() => setAgeIdx((i) => Math.max(0, i - 1))}
            disabled={ageIdx === 0}
            className="btn-ghost h-11 w-11 rounded-full border-white/15 bg-white/5 p-0 hover:bg-white/10"
          >
            <IconMinus className="h-5 w-5" />
          </Focusable>
          <span className="min-w-24 text-center font-display text-xl font-bold">
            {ageLabel(AGE_STEPS[ageIdx])}
          </span>
          <Focusable
            ariaLabel="Aumentar classificação"
            onActivate={() => setAgeIdx((i) => Math.min(AGE_STEPS.length - 1, i + 1))}
            disabled={ageIdx === AGE_STEPS.length - 1}
            className="btn-ghost h-11 w-11 rounded-full border-white/15 bg-white/5 p-0 hover:bg-white/10"
          >
            <IconPlus className="h-5 w-5" />
          </Focusable>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          {profile && (
            <Focusable
              onActivate={del}
              disabled={profilesCount <= 1}
              className={`btn-ghost ${
                confirmDelete
                  ? 'border-live-500 bg-live-500/15 text-live-400'
                  : 'border-live-500/30 bg-white/5 text-live-400 hover:bg-live-500/10'
              }`}
            >
              <IconTrash className="h-5 w-5" />
              {confirmDelete ? 'Confirmar exclusão' : 'Excluir perfil'}
            </Focusable>
          )}
        </div>
        <div className="flex gap-3">
          <Focusable
            className="btn-ghost border-white/15 bg-white/5 hover:bg-white/10"
            onActivate={() => setEditing(null)}
          >
            Cancelar
          </Focusable>
          <Focusable
            className="btn-primary text-night-950"
            style={{ background: 'linear-gradient(92deg, #38E8FF, #FF5FB0)' }}
            onActivate={save}
            disabled={!valid}
          >
            <IconCheck className="h-5 w-5" />
            Salvar perfil
          </Focusable>
        </div>
      </div>
    </form>
  );
}