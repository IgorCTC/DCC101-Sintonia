import { useEffect, useRef, type RefObject } from 'react';
import type Hls from 'hls.js';
import { useAppStore } from '../store';

interface Handlers {
  onEnded: () => void;
  onError: () => void;
}

export function useVideoEngine(
  videoRef: RefObject<HTMLVideoElement | null>,
  handlers: Handlers,
) {
  const currentItem = useAppStore((s) => s.currentItem);
  const playerState = useAppStore((s) => s.playerState);
  const setPlayerState = useAppStore((s) => s.setPlayerState);
  const setTransitioning = useAppStore((s) => s.setTransitioning);
  const setProgress = useAppStore((s) => s.setProgress);

  const hlsRef = useRef<Hls | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const url = currentItem?.mediaUrl;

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
      void video.play().catch(() => {});
    };

    destroyHls();
    if (url.includes('.m3u8')) {
      void import('hls.js')
        .then(({ default: HlsCtor }) => {
          if (cancelled) return;
          if (HlsCtor.isSupported()) {
            const hls = new HlsCtor({ maxBufferLength: 20 });
            hlsRef.current = hls;
            hls.on(HlsCtor.Events.ERROR, (_e, data) => {
              if (data.fatal) {
                destroyHls();
                handlersRef.current.onError();
              }
            });
            hls.on(HlsCtor.Events.MANIFEST_PARSED, () => {
              void video.play().catch(() => {});
            });
            hls.loadSource(url);
            hls.attachMedia(video);
          } else {
            native();
          }
        })
        .catch(() => {
          if (!cancelled) native();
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

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !url) return;
    if (playerState === 'paused') v.pause();
    else if (playerState === 'playing') void v.play().catch(() => {});
  }, [playerState, url, videoRef]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onPlaying = () => {
      setPlayerState('playing');
      setTransitioning(false);
    };
    const onWaiting = () => setPlayerState('loading');
    const onPause = () => {
      if (useAppStore.getState().playerState === 'playing') setPlayerState('paused');
    };
    const onTime = () =>
      setProgress(v.currentTime, Number.isFinite(v.duration) ? v.duration : 0);
    const onEnded = () => handlersRef.current.onEnded();
    const onError = () => handlersRef.current.onError();

    v.addEventListener('playing', onPlaying);
    v.addEventListener('waiting', onWaiting);
    v.addEventListener('pause', onPause);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('loadedmetadata', onTime);
    v.addEventListener('ended', onEnded);
    v.addEventListener('error', onError);
    return () => {
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('waiting', onWaiting);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('loadedmetadata', onTime);
      v.removeEventListener('ended', onEnded);
      v.removeEventListener('error', onError);
    };
  }, [videoRef, setPlayerState, setTransitioning, setProgress]);
}