import { useEffect, useRef, useState, useMemo } from 'react';
import { GameEngine } from './game/GameEngine';
import { ScoreApiService } from './services/ScoreApiService';

export default function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const apiService = useMemo(() => new ScoreApiService(), []);

  const [playerName, setPlayerName] = useState('Игрок 1');
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [leaders, setLeaders] = useState([]);

  const loadLeaders = async () => {
    try {
      const data = await apiService.fetchLeaderboard();
      setLeaders(data);
    } catch (e) {
      console.error(e);
    }
  };

  // Загружаем список лидеров сразу при входе на сайт
  useEffect(() => {
    loadLeaders();
  }, []);

  const handleStartGame = () => {
    if (!playerName.trim()) return alert('Введите имя игрока!');
    setScore(0);
    setIsPlaying(true);

    engineRef.current = new GameEngine(canvasRef.current, {
      onScoreUpdate: (newScore) => setScore(newScore),
      onGameOver: async (finalScore) => {
        setIsPlaying(false);
        await apiService.submitScore(playerName, finalScore);
        await loadLeaders(); // Обновляем список лидеров после проигрыша
      },
    });
    engineRef.current.start();
  };

  return (
    <div style={{ display: 'flex', gap: '40px', padding: '20px', fontFamily: 'sans-serif' }}>
      <div>
        <h2>Космический уклонист</h2>
        <div style={{ marginBottom: '10px' }}>
          <input
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            disabled={isPlaying}
            placeholder="Ваше имя"
          />
          <button onClick={handleStartGame} disabled={isPlaying} style={{ marginLeft: '10px' }}>
            {isPlaying ? 'Игра идет...' : 'Старт'}
          </button>
        </div>
        <p>Текущий счет: <strong>{score}</strong> (Управление: стрелки влево/вправо или A/D)</p>
        <canvas
          ref={canvasRef}
          width={400}
          height={500}
          style={{ border: '2px solid #333', background: '#111', display: 'block' }}
        />
      </div>

      <div>
        <h2>Таблица лидеров (Топ-10)</h2>
        <ol>
          {leaders.map((item) => (
            <li key={item.id} style={{ marginBottom: '6px' }}>
              <strong>{item.player_name}</strong> — {item.score} очков
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}