// routes/profile.routes.ts
import { Router } from 'express';
import { listProfiles } from '../services/recommendation.service';

export const profileRouter = Router();

profileRouter.get('/', (_req, res) => res.json(listProfiles()));