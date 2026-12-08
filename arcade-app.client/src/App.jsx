import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { GameEngine } from './game/GameEngine';
import { ScoreApiService } from './services/ScoreApiService';
import { translations } from './i18n/translations';
import './App.css';

const STORAGE_NAME_KEY = 'arcade_player_name';
const STORAGE_LANG_KEY = 'arcade_lang';

export default function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const apiService = useMemo(() => new ScoreApiService(), []);

  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'en' || saved === 'ru' ? saved : 'ru';
  });

  const [savedName, setSavedName] = useState(() => localStorage.getItem(STORAGE_NAME_KEY) || '');
  const [nameInput, setNameInput] = useState(() => localStorage.getItem(STORAGE_NAME_KEY) || '');
  const [isEditingName, setIsEditingName] = useState(() => !localStorage.getItem(STORAGE_NAME_KEY));

  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [leaders, setLeaders] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const t = translations[lang];

  const handleLanguageChange = (nextLang) => {
    setLang(nextLang);
    localStorage.setItem(STORAGE_LANG_KEY, nextLang);
  };

  const loadLeaders = useCallback(async () => {
    try {
      const data = await apiService.fetchLeaderboard();
      setLeaders(data);
      setErrorMsg('');
    } catch (e) {
      console.error(e);
      setErrorMsg(translations[lang].leaderboardError);
    }
  }, [apiService, lang]);

  useEffect(() => {
    let active = true;
    apiService
      .fetchLeaderboard()
      .then((data) => {
        if (!active) return;
        setLeaders(data);
        setErrorMsg('');
      })
      .catch((e) => {
        console.error(e);
        if (active) setErrorMsg(translations[lang].leaderboardError);
      });
    return () => {
      active = false;
    };
  }, [apiService, lang]);

  useEffect(() => {
    if (canvasRef.current && !engineRef.current) {
      const previewEngine = new GameEngine(canvasRef.current, {
        onScoreUpdate: () => {},
        onGameOver: () => {},
      });
      previewEngine.drawIdleScene();
    }
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  const commitName = (e) => {
    if (e) e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 30);
    if (!cleaned) {
      setErrorMsg(t.nameRequired);
      return null;
    }
    setErrorMsg('');
    setSavedName(cleaned);
    setNameInput(cleaned);
    setIsEditingName(false);
    localStorage.setItem(STORAGE_NAME_KEY, cleaned);
    return cleaned;
  };

  const handleStartGame = () => {
    const activeName = isEditingName ? commitName() : savedName;
    if (!activeName) return;

    setErrorMsg('');
    setScore(0);
    setLastResult(null);
    setIsPlaying(true);

    engineRef.current = new GameEngine(canvasRef.current, {
      onScoreUpdate: (newScore) => setScore(newScore),
      onGameOver: async (finalScore) => {
        setIsPlaying(false);
        setHasPlayed(true);
        try {
          const result = await apiService.submitScore(activeName, finalScore);
          setLastResult({ ...result, finalScore });
          await loadLeaders();
        } catch (err) {
          console.error(err);
          setLastResult({ finalScore, isNewRecord: false, previousBest: null });
          setErrorMsg(translations[lang].saveError);
        }
      },
    });
    engineRef.current.start();
  };

  return (
    <div className="space-app">
      <header className="space-header">
        <h1 className="brand-title">{t.title}</h1>

        <div className="lang-switcher" role="group" aria-label="Language switcher">
          <button
            type="button"
            className={`lang-btn ${lang === 'ru' ? 'active' : ''}`}
            onClick={() => handleLanguageChange('ru')}
          >
            RU
          </button>
          <button
            type="button"
            className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
            onClick={() => handleLanguageChange('en')}
          >
            EN
          </button>
        </div>
      </header>

      {errorMsg && <div className="error-banner">{errorMsg}</div>}

      <main className="space-layout">
        <section className="game-column">
          <div className="top-bar">
            {isEditingName || !savedName ? (
              <form className="pilot-form" onSubmit={commitName}>
                <input
                  className="pilot-input"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  disabled={isPlaying}
                  maxLength={30}
                  placeholder={t.namePlaceholder}
                  aria-label={t.enterNamePrompt}
                />
                <button type="submit" className="btn-primary btn-small" disabled={isPlaying}>
                  {t.saveName}
                </button>
              </form>
            ) : (
              <div className="pilot-inline">
                <span className="pilot-name">{savedName}</span>
                <button
                  type="button"
                  className="link-btn"
                  disabled={isPlaying}
                  onClick={() => {
                    setNameInput(savedName);
                    setIsEditingName(true);
                  }}
                >
                  {t.changeName}
                </button>
              </div>
            )}

            <div className="score-inline">
              {t.score}: <strong>{score}</strong>
            </div>
          </div>

          <div className="canvas-wrapper">
            <canvas ref={canvasRef} width={400} height={500} className="game-canvas" />

            {!isPlaying && (
              <div className="canvas-overlay">
                {hasPlayed && lastResult ? (
                  <>
                    <h2 className="overlay-title danger">{t.gameOverTitle}</h2>
                    <div className="overlay-score">
                      {t.finalScore}: <strong>{lastResult.finalScore}</strong>
                    </div>
                    {lastResult.isNewRecord ? (
                      <p className="record-note is-new">{t.newRecordBadge}</p>
                    ) : (
                      lastResult.record?.score != null && (
                        <p className="record-note">
                          {t.recordKept}: <strong>{lastResult.record.score}</strong>
                        </p>
                      )
                    )}
                    <button type="button" className="btn-primary" onClick={handleStartGame}>
                      {t.playAgain}
                    </button>
                  </>
                ) : (
                  <>
                    <h2 className="overlay-title">{t.readyTitle}</h2>
                    <p className="overlay-subtitle">{t.readySubtitle}</p>
                    <button type="button" className="btn-primary" onClick={handleStartGame}>
                      {t.startGame}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <p className="controls-hint">{t.controlsHint}</p>
        </section>

        <section className="leaderboard-panel">
          <h2 className="leaderboard-title">{t.leaderboardTitle}</h2>

          {leaders.length === 0 ? (
            <div className="empty-state">{t.leaderboardEmpty}</div>
          ) : (
            <ol className="leaderboard-list">
              {leaders.map((item, index) => {
                const rank = index + 1;
                const isCurrentPlayer =
                  savedName && item.player_name.toLowerCase() === savedName.toLowerCase();
                return (
                  <li
                    key={item.id}
                    className={`leaderboard-item ${isCurrentPlayer ? 'is-current' : ''}`}
                  >
                    <div className="leader-left">
                      <span className="leader-rank">{rank}.</span>
                      <span className="leader-name">{item.player_name}</span>
                    </div>
                    <span className="leader-score">
                      {item.score} {t.pointsUnit}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </main>
    </div>
  );
}
