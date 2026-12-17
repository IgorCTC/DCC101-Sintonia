import { useEffect, useRef, type RefObject } from 'react';
import type Hls from 'hls.js';
import { useAppStore } from '../store';

interface Handlers {
  onEnded: () => void;
  onError: () => void;
}

const LOAD_WATCHDOG_MS = 20000;

function isHlsUrl(url: string): boolean {
  return /\.m3u8($|\?)/i.test(url);
}

/** play() tolerante à política de autoplay: se bloqueado, vira 'paused' (botão play aparece). */
function attemptPlay(v: HTMLVideoElement): void {
  const p = v.play();
  if (!p || typeof p.then !== 'function') return;
  p.then(() => {
    const s = useAppStore.getState();
    if (s.page === 'watching' && s.playerState === 'loading') {
      s.setPlayerState('playing');
      s.setTransitioning(false);
    }
  }).catch((err: unknown) => {
    if ((err as DOMException | null)?.name === 'NotAllowedError') {
      const s = useAppStore.getState();
      s.setPlayerState('paused');
      s.setTransitioning(false);
    }
  });
}

export function useVideoEngine(
  videoRef: RefObject<HTMLVideoElement | null>,
  handlers: Handlers,
) {
  const currentItem = useAppStore((s) => s.currentItem);
  const playerState = useAppStore((s) => s.playerState);
  const page = useAppStore((s) => s.page);
  const setPlayerState = useAppStore((s) => s.setPlayerState);
  const setTransitioning = useAppStore((s) => s.setTransitioning);
  const setProgress = useAppStore((s) => s.setProgress);

  const hlsRef = useRef<Hls | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const url = currentItem?.mediaUrl;

  /* Anexa a fonte: HLS via hls.js (Chrome/Firefox) ou nativo (Safari), MP4 direto. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !url) return;
    let cancelled = false;

    const destroyHls = () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
    const native = () => {
      video.src = url;
      video.load();
      attemptPlay(video);
    };

    destroyHls();

    if (isHlsUrl(url)) {
      const nativeHls = video.canPlayType('application/vnd.apple.mpegurl') !== '';
      void import('hls.js')
        .then(({ default: HlsCtor }) => {
          if (cancelled) return;
          if (HlsCtor.isSupported()) {
            const hls = new HlsCtor({
              maxBufferLength: 20,
              manifestLoadingTimeOut: 8000,
              manifestLoadingMaxRetry: 1,
              levelLoadingTimeOut: 8000,
              fragLoadingTimeOut: 12000,
            });
            hlsRef.current = hls;
            hls.on(HlsCtor.Events.ERROR, (_e, data) => {
              if (!data.fatal || cancelled) return;
              destroyHls();
              handlersRef.current.onError();
            });
            hls.on(HlsCtor.Events.MANIFEST_PARSED, () => {
              if (!cancelled) attemptPlay(video);
            });
            hls.loadSource(url);
            hls.attachMedia(video);
          } else if (nativeHls) {
            native();
          } else {
            handlersRef.current.onError();
          }
        })
        .catch(() => {
          if (cancelled) return;
          if (nativeHls) native();
          else handlersRef.current.onError();
        });
    } else {
      native();
    }

    return () => {
      cancelled = true;
      destroyHls();
      video.pause();
    };
  }, [url, videoRef]);

  /* Sincroniza play/pause com o store E com a página: fora de Watching o vídeo pausa. */
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !url) return;
    if (page !== 'watching') {
      v.pause();
      return;
    }
    if (playerState === 'paused' || playerState === 'error') {
      v.pause();
      return;
    }
    attemptPlay(v);
  }, [playerState, url, page, videoRef]);

  /* Eventos do elemento de vídeo → estado do player. */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onPlaying = () => {
      setPlayerState('playing');
      setTransitioning(false);
    };
    const onCanPlay = () => {
      const s = useAppStore.getState();
      if (s.page === 'watching' && s.playerState === 'loading') attemptPlay(v);
    };
    const onWaiting = () => {
      if (useAppStore.getState().playerState !== 'paused') setPlayerState('loading');
    };
    const onPause = () => {
      const s = useAppStore.getState();
      if (s.playerState === 'playing' && s.page === 'watching') setPlayerState('paused');
    };
    const onTime = () =>
      setProgress(v.currentTime, Number.isFinite(v.duration) ? v.duration : 0);
    const onEnded = () => handlersRef.current.onEnded();
    const onError = () => handlersRef.current.onError();

    v.addEventListener('playing', onPlaying);
    v.addEventListener('canplay', onCanPlay);
    v.addEventListener('waiting', onWaiting);
    v.addEventListener('pause', onPause);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('loadedmetadata', onTime);
    v.addEventListener('ended', onEnded);
    v.addEventListener('error', onError);
    return () => {
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('canplay', onCanPlay);
      v.removeEventListener('waiting', onWaiting);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('loadedmetadata', onTime);
      v.removeEventListener('ended', onEnded);
      v.removeEventListener('error', onError);
    };
  }, [videoRef, setPlayerState, setTransitioning, setProgress]);

  /* Watchdog: só declara falha se nada chegou; se há buffer, cutuca o play. */
  useEffect(() => {
    if (!url) return;
    const t = window.setTimeout(() => {
      const v = videoRef.current;
      const s = useAppStore.getState();
      if (!v || s.page !== 'watching' || s.playerState !== 'loading') return;
      if (s.currentItem?.mediaUrl !== url) return;

      const hasData = v.readyState >= 2 || (v.buffered.length > 0 && v.buffered.end(0) > 0);
      const noSource = v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE;

      if (noSource || !hasData) handlersRef.current.onError();
      else attemptPlay(v);
    }, LOAD_WATCHDOG_MS);
    return () => window.clearTimeout(t);
  }, [url, playerState, videoRef]);
}
