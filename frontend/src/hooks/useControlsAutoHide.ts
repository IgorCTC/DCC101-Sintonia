import { useEffect } from 'react';
import { useAppStore } from '../store';

const IDLE_HIDE_MS = 3400;

/**
 * Dono ÚNICO do temporizador de ociosidade do chrome do player
 * (controles inferiores + barra de progresso + "A seguir" + botão Guia).
 * Deve ser chamado uma única vez, pela página Watching.
 * Os demais componentes apenas leem `controlsVisible` no store.
 */
export function useControlsAutoHide(): void {
  const playerState = useAppStore((s) => s.playerState);
  const setControlsVisible = useAppStore((s) => s.setControlsVisible);

  useEffect(() => {
    let timer: number | null = null;

    const clear = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    };

    const hide = () => {
      timer = null;
      setControlsVisible(false);
      const active = document.activeElement as HTMLElement | null;
      if (active?.closest('[data-player-chrome="true"]')) active.blur();
    };

    const show = () => {
      if (!useAppStore.getState().controlsVisible) setControlsVisible(true);
      clear();
      if (useAppStore.getState().playerState === 'playing') {
        timer = window.setTimeout(hide, IDLE_HIDE_MS);
      }
    };

    show();
    // keydown em captura: acorda o chrome mesmo quando a barra consome as setas.
    window.addEventListener('keydown', show, true);
    window.addEventListener('pointermove', show);
    window.addEventListener('pointerdown', show);
    window.addEventListener('focusin', show);

    return () => {
      clear();
      window.removeEventListener('keydown', show, true);
      window.removeEventListener('pointermove', show);
      window.removeEventListener('pointerdown', show);
      window.removeEventListener('focusin', show);
      setControlsVisible(true);
    };
  }, [playerState, setControlsVisible]);
}