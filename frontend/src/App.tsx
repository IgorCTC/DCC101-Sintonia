import { useEffect } from 'react';
import { PersistentPlayer } from './components/player/PersistentPlayer';
import { Home } from './pages/Home';
import { Profiles } from './pages/Profiles';
import { Watching } from './pages/Watching';
import { handleDpadNavigation } from './utils/focusManager';
import { useAppStore } from './store';

export function App() {
  const page = useAppStore((s) => s.page);
  const navigate = useAppStore((s) => s.navigate);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        // botão "voltar" do controle remoto
        navigate(page === 'watching' ? 'home' : 'profiles');
        return;
      }
      handleDpadNavigation(e);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [page, navigate]);

  return (
    <div className="w-screen h-screen bg-black overflow-hidden">
      {/* D12: player continua FORA da troca de páginas — nunca desmonta */}
      <PersistentPlayer />
      <div className="relative z-10">
        {page === 'profiles' && <Profiles />}
        {page === 'home' && <Home />}
        {page === 'watching' && <Watching />}
      </div>
    </div>
  );
}