import { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import { useProfile } from '../hooks/useProfile';
import { GUEST_PROFILE } from '../store/slices/profileSlice';
import { ProfileSelector } from '../components/profile/ProfileSelector';
import { ProfileEditor } from '../components/profile/ProfileEditor';
import { Focusable } from '../components/navigation/Focusable';
import { Logo, IconPencil, IconCheck, IconUser, IconPlay } from '../components/ui/icons';

export function Profiles() {
  const editing = useAppStore((s) => s.editing);
  const activeProfile = useAppStore((s) => s.activeProfile);
  const queue = useAppStore((s) => s.queue);
  const currentItem = useAppStore((s) => s.currentItem);
  const navigate = useAppStore((s) => s.navigate);
  const { loadProfiles, selectProfile } = useProfile();
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  return (
    <div className="tv-safe relative flex h-full flex-col overflow-y-auto">
      <header className="flex animate-fade-up flex-col items-center gap-3 text-center">
        <Logo className="h-16 w-16" />
        <h1 className="text-gradient font-display text-5xl font-extrabold">Sintonia</h1>
        <p className="flex flex-wrap items-center justify-center gap-2 text-sm font-medium text-mist-500">
          <span className="chip border border-signal-400/40 bg-signal-500/10 text-signal-300">TV 3.0</span>
          Guia universal · Zapping inteligente com IA
        </p>
      </header>

      <main className="mx-auto mt-10 w-full max-w-5xl flex-1">
        {editing ? (
          <ProfileEditor key={editing === 'new' ? 'new' : editing.id} profile={editing === 'new' ? null : editing} />
        ) : (
          <>
            <div className="animate-fade-up text-center" style={{ animationDelay: '80ms' }}>
              <h2 className="font-display text-3xl font-bold sm:text-4xl">Quem está assistindo?</h2>
              <p className="mt-2 text-mist-500">
                Escolha um perfil e a sua fila contínua começa na hora — sem menus, sem fadiga de escolha.
              </p>
            </div>
            <div className="mt-9">
              <ProfileSelector editMode={editMode} />
            </div>
            <div className="mt-9 flex animate-fade-up flex-wrap items-center justify-center gap-3" style={{ animationDelay: '260ms' }}>
              <Focusable
                className={`btn-ghost ${editMode ? 'border-onair-400/60 text-onair-300' : ''}`}
                onActivate={() => setEditMode((v) => !v)}
              >
                {editMode
                  ? <><IconCheck className="h-5 w-5" />Concluir edição</>
                  : <><IconPencil className="h-5 w-5" />Gerenciar perfis</>}
              </Focusable>
              <Focusable className="btn-ghost" onActivate={() => selectProfile(GUEST_PROFILE)}>
                <IconUser className="h-5 w-5" />
                Modo visitante
              </Focusable>
              {activeProfile && queue.length > 0 && (
                <Focusable className="btn-primary" onActivate={() => navigate(currentItem ? 'watching' : 'home')}>
                  <IconPlay className="h-5 w-5" />
                  Voltar à fila de {activeProfile.name}
                </Focusable>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="mt-10 flex animate-fade-up flex-wrap items-center justify-center gap-4 pb-2 text-xs text-mist-700" style={{ animationDelay: '340ms' }}>
        <span className="flex items-center gap-1.5">
          <span className="kbd">←</span><span className="kbd">↑</span><span className="kbd">↓</span><span className="kbd">→</span> navegar
        </span>
        <span className="flex items-center gap-1.5"><span className="kbd">OK</span> selecionar</span>
        <span className="flex items-center gap-1.5"><span className="kbd">Esc</span> voltar</span>
      </footer>
    </div>
  );
}