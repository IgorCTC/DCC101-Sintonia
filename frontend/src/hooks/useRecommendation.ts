import { useCallback } from 'react';
import { useAppStore } from '../store';
import { fetchRecommendations } from '../services/recommendationApi';
import { ApiError } from '../services/apiClient';
import { fallbackQueue } from '../mocks/fallbackQueue';

export function useRecommendation() {
  const setLoading = useAppStore((s) => s.setLoading);
  const setError = useAppStore((s) => s.setError);
  const setQueue = useAppStore((s) => s.setQueue);
  const setFallbackQueue = useAppStore((s) => s.setFallbackQueue);

  const loadQueue = useCallback(async (): Promise<boolean> => {
    const s = useAppStore.getState();
    const profile = s.activeProfile;
    if (!profile) return false;
    if (s.isLoading) return true;

    const mood = s.moodOverride ?? undefined;
    const key = `${profile.id}|${mood ?? 'auto'}`;
    setLoading(true);
    setError(null);
    try {
      const response = await fetchRecommendations({ profileId: profile.id, mood, limit: 12 });
      setQueue(response, key);
      return true;
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      setFallbackQueue(fallbackQueue, key);
      setError(
        status === 404
          ? 'Perfil local — exibindo fila de demonstração.'
          : 'API indisponível — modo de demonstração ativado.',
      );
      return true;
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError, setQueue, setFallbackQueue]);

  return { loadQueue };
}