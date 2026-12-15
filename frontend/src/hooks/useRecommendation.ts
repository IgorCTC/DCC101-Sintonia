import { useCallback } from 'react';
import { useAppStore } from '../store';
import { fetchRecommendations } from '../services/recommendationApi';
import { fallbackQueue } from '../mocks/fallbackQueue';
import type { Mood } from '../types/content';

export function useRecommendation() {
  const { activeProfile, moodOverride, setQueue, setFallbackQueue, setLoading, setError } = useAppStore();

  const loadQueue = useCallback(async (mood?: Mood) => {
    if (!activeProfile) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetchRecommendations({
        profileId: activeProfile.id,
        mood: mood ?? moodOverride ?? undefined,
        limit: 8,
      });
      setQueue(response);
    } catch (err) {
      // Limitação 17: API inteira fora do ar → fila hardcoded
      console.warn('[Sintonia] API indisponível, usando fallback local:', err);
      setFallbackQueue(fallbackQueue);
      setError('Modo offline — fila de reserva ativada');
    } finally {
      setLoading(false);
    }
  }, [activeProfile, moodOverride, setQueue, setFallbackQueue, setLoading, setError]);

  return { loadQueue };
}