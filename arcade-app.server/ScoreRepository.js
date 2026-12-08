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
    return this.saveOrUpdateScore(playerName, score);
  }

  async saveOrUpdateScore(playerName, score) {
    const existingQuery =
      'SELECT id, player_name, score FROM leaderboard WHERE LOWER(player_name) = LOWER($1) ORDER BY score DESC LIMIT 1';
    const { rows: existingRows } = await this.pool.query(existingQuery, [playerName]);

    if (existingRows.length > 0) {
      const existing = existingRows[0];
      if (score > existing.score) {
        const updateQuery =
          'UPDATE leaderboard SET score = $1, player_name = $2 WHERE id = $3 RETURNING id, player_name, score';
        const { rows: updatedRows } = await this.pool.query(updateQuery, [
          score,
          playerName,
          existing.id,
        ]);
        return {
          record: updatedRows[0],
          isNewRecord: true,
          previousBest: existing.score,
        };
      }

      return {
        record: existing,
        isNewRecord: false,
        previousBest: existing.score,
      };
    }

    const insertQuery =
      'INSERT INTO leaderboard (player_name, score) VALUES ($1, $2) RETURNING id, player_name, score';
    const { rows: insertedRows } = await this.pool.query(insertQuery, [playerName, score]);
    return {
      record: insertedRows[0],
      isNewRecord: true,
      previousBest: null,
    };
  }
}