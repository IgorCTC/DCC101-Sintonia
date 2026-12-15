import { Router } from 'express';
import { getRecommendations } from '../controllers/recommendation.controller';

export const recommendationRouter = Router();

recommendationRouter.get('/', getRecommendations);