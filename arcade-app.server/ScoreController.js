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
      if (!playerName || typeof score !== 'number' || score < 0) {
        return res.status(400).json({ error: 'Некорректные данные' });
      }
      const saved = await this.repository.addScore(playerName.trim().slice(0, 30), Math.floor(score));
      res.status(201).json(saved);
    } catch (err) {
      res.status(500).json({ error: 'Ошибка сохранения рекорда' });
    }
  };
}