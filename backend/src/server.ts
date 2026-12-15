import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import { profileRouter } from './routes/profile.routes';
import { recommendationRouter } from './routes/recomendation.routes';
import { catalogRouter } from './routes/catalog.routes';

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  return res.json({
    status: 'ok',
    service: 'sintonia-backend',
    llmConfigured: Boolean(process.env.OPENAI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/profiles', profileRouter);
app.use('/api/catalog', catalogRouter);
app.use('/api/recommendations', recommendationRouter);

app.listen(PORT, () => {
  console.log(`[sintonia-backend] Rodando em http://localhost:${PORT}`);
});