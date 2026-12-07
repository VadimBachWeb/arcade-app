export class ScoreRepository {
  constructor(dbPool) {
    this.pool = dbPool; // Внедрение зависимости (Dependency Injection)
  }

  async getTopScores(limit = 10) {
    const query = 'SELECT id, player_name, score FROM leaderboard ORDER BY score DESC LIMIT $1';
    const { rows } = await this.pool.query(query, [limit]);
    return rows;
  }

  async addScore(playerName, score) {
    const query = 'INSERT INTO leaderboard (player_name, score) VALUES ($1, $2) RETURNING *';
    const { rows } = await this.pool.query(query, [playerName, score]);
    return rows[0];
  }
}