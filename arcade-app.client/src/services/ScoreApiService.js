export class ScoreApiService {
  constructor(baseUrl = 'http://localhost:5000/api') {
    this.baseUrl = baseUrl;
  }

  async fetchLeaderboard() {
    const response = await fetch(`${this.baseUrl}/scores`);
    if (!response.ok) throw new Error('Failed to fetch leaderboard');
    return response.json();
  }

  async submitScore(playerName, score) {
    const response = await fetch(`${this.baseUrl}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName, score }),
    });
    if (!response.ok) throw new Error('Failed to save score');
    return response.json();
  }
}
