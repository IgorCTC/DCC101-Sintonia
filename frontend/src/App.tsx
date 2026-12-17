import { useEffect } from 'react';
import { useAppStore } from './store';
import { PersistentPlayer } from './components/player/PersistentPlayer';
import { Profiles } from './pages/Profiles';
import { Home } from './pages/Home';
import { Watching } from './pages/Watching';
import { Focusable } from './components/navigation/Focusable';
import { IconVolume, IconVolumeX } from './components/ui/icons';
import { handleDpadNavigation } from './utils/focusManager';
import { sfx } from './utils/sound';

export function App() {
  const page = useAppStore((s) => s.page);
  const soundOn = useAppStore((s) => s.soundOn);
  const toggleSound = useAppStore((s) => s.toggleSound);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = document.activeElement as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (e.key === 'Escape' || e.key === 'Backspace') {
        if (typing && e.key === 'Backspace') return;
        e.preventDefault();
        const s = useAppStore.getState();
        if (s.editing) { s.setEditing(null); sfx.back(); return; }
        if (s.page === 'watching') { s.navigate('home'); sfx.back(); return; }
        if (s.page === 'home') { s.navigate('profiles'); sfx.back(); return; }
        return;
      }
      if (e.key === ' ' && !typing && !(target instanceof HTMLButtonElement)) {
        const s = useAppStore.getState();
        if (s.page === 'watching' && s.currentItem) {
          e.preventDefault();
          s.setPlayerState(s.playerState === 'playing' ? 'paused' : 'playing');
        }
        return;
      }
      handleDpadNavigation(e);
    };
    const onFocusIn = (e: FocusEvent) => {
      if ((e.target as Element).closest?.('[data-focusable]')) sfx.focus();
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.('[data-focusable]')) sfx.select();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-night-950 font-body text-mist-100">
      <PersistentPlayer />

      {page !== 'watching' && (
        <div className="pointer-events-none absolute inset-0 z-[1] bg-night-950/90 backdrop-blur-sm" />
      )}

      <div aria-hidden className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        {page !== 'watching' && (
          <>
            <div className="absolute -left-[10%] -top-[20%] h-[60vh] w-[55vw] animate-aurora-a rounded-full opacity-35 blur-[110px]"
              style={{ background: 'radial-gradient(circle at 30% 30%, #00D9F5, transparent 65%)' }} />
            <div className="absolute -right-[12%] top-[30%] h-[65vh] w-[50vw] animate-aurora-b rounded-full opacity-30 blur-[120px]"
              style={{ background: 'radial-gradient(circle at 60% 40%, #FF2E9A, transparent 65%)' }} />
            <div className="absolute -bottom-[25%] left-[25%] h-[55vh] w-[45vw] animate-aurora-c rounded-full opacity-25 blur-[130px]"
              style={{ background: 'radial-gradient(circle at 50% 50%, #FFB020, transparent 65%)' }} />
          </>
        )}
        <div className={`scanlines absolute inset-0 ${page === 'watching' ? 'opacity-25' : 'opacity-60'}`} />
        <div className="grain absolute inset-0 opacity-[0.05] mix-blend-overlay" />
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(130% 100% at 50% 0%, transparent 55%, rgba(4,6,13,.8) 100%)' }} />
      </div>

      <main className={`relative z-10 h-full ${page === 'watching' ? 'pointer-events-none' : ''}`}>
        {page === 'profiles' && <Profiles />}
        {page === 'home' && <Home />}
        {page === 'watching' && <Watching />}
      </main>

      <div className="fixed right-[4vw] top-[4vh] z-50">
        <Focusable
          onActivate={toggleSound}
          ariaLabel={soundOn ? 'Silenciar sons da interface' : 'Ativar sons da interface'}
          className={`flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition ${
            soundOn
              ? 'border-white/15 bg-night-800/80 text-mist-300 hover:text-signal-300'
              : 'border-live-500/50 bg-live-500/10 text-live-400'
          }`}
        >
          {soundOn ? <IconVolume className="h-5 w-5" /> : <IconVolumeX className="h-5 w-5" />}
        </Focusable>
      </div>
    </div>
  );
}