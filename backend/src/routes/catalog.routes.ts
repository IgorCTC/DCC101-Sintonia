// routes/catalog.routes.ts
import { Router } from 'express';
import { listCatalog } from '../services/recommendation.service';

export const catalogRouter = Router();

catalogRouter.get('/', (_req, res) => res.json(listCatalog()));