export class ScoreApiService {
  constructor(baseUrl = 'http://localhost:5000/api') {
    this.baseUrl = baseUrl;
  }

  async fetchLeaderboard() {
    const response = await fetch(`${this.baseUrl}/scores`);
    if (!response.ok) throw new Error('Не удалось загрузить таблицу лидеров');
    return response.json();
  }

  async submitScore(playerName, score) {
    const response = await fetch(`${this.baseUrl}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName, score }),
    });
    if (!response.ok) throw new Error('Не удалось сохранить результат');
    return response.json();
  }
}