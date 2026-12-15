import type { Request, Response } from 'express';
import {
  generateRecommendationQueue,
  ProfileNotFoundError,
  MOODS,
  type Mood,
} from '../services/recommendation.service';

export async function getRecommendations(req: Request, res: Response) {
  try {
    const profileId = String(req.query.profileId ?? 'profile-1');

    const rawMood = req.query.mood ? String(req.query.mood) : undefined;
    if (rawMood && !MOODS.includes(rawMood as Mood)) {
      return res.status(400).json({
        error: 'Humor inválido',
        allowed: MOODS,
      });
    }

    const rawLimit = Number(req.query.limit ?? 8);
    const limit = Number.isFinite(rawLimit) ? Math.min(20, Math.max(1, rawLimit)) : 8;

    const result = await generateRecommendationQueue({
      profileId,
      mood: rawMood as Mood | undefined,
      limit,
    });

    return res.json(result);
  } catch (error) {
    if (error instanceof ProfileNotFoundError) {
      return res.status(404).json({ error: error.message });
    }

    console.error('[recommendation.controller]', error);
    return res.status(500).json({ error: 'Erro ao gerar a fila de recomendação' });
  }
}