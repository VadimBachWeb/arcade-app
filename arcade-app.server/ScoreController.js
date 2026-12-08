export class ScoreController {
  constructor(scoreRepository) {
    this.repository = scoreRepository;
  }

  getLeaderboard = async (req, res) => {
    try {
      const scores = await this.repository.getTopScores(10);
      res.json(scores);
    } catch (err) {
      res.status(500).json({ error: 'Ошибка загрузки рекордов' });
    }
  };

  saveScore = async (req, res) => {
    try {
      const { playerName, score } = req.body;
      const trimmedName = typeof playerName === 'string' ? playerName.trim().slice(0, 30) : '';
      if (!trimmedName || typeof score !== 'number' || Number.isNaN(score) || score < 0) {
        return res.status(400).json({ error: 'Некорректные данные' });
      }
      const result = await this.repository.saveOrUpdateScore(trimmedName, Math.floor(score));
      const status = result.isNewRecord && result.previousBest === null ? 201 : 200;
      res.status(status).json(result);
    } catch (err) {
      res.status(500).json({ error: 'Ошибка сохранения рекорда' });
    }
  };
}