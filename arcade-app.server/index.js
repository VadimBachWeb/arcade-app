import express from 'express';
import cors from 'cors';
import { pool } from './db.js';
import { ScoreRepository } from './ScoreRepository.js';
import { ScoreController } from './ScoreController.js';

const app = express();
app.use(cors());
app.use(express.json());

// Связываем зависимости (Dependency Injection)
const scoreRepository = new ScoreRepository(pool);
const scoreController = new ScoreController(scoreRepository);

app.get('/api/scores', scoreController.getLeaderboard);
app.post('/api/scores', scoreController.saveScore);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));