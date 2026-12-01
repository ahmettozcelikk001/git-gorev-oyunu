import { useState } from 'react';
import { BADGES } from '../game/badges';
import type { ThemeMode } from '../game/storage';
import type { LevelData } from '../types/level';

interface HeaderProps {
  currentLevel: LevelData;
  totalLevels: number;
  score: number;
  unlockedBadgesCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenBadges: () => void;
  onResetProgress: () => void;
}

export function Header({
  currentLevel,
  totalLevels,
  score,
  unlockedBadgesCount,
  theme,
  onToggleTheme,
  onOpenBadges,
  onResetProgress,
}: HeaderProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  function handleConfirmReset() {
    onResetProgress();
    setConfirmingReset(false);
  }

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <span className="brand-tag">Squad 02</span>
        <h1 className="top-bar-title">
          Seviye {currentLevel.id}/{totalLevels} · {currentLevel.title}
        </h1>
      </div>

      <div className="top-bar-right">
        <div className="score-pill" aria-live="polite">
          Puan: <strong>{score}</strong>
        </div>

        <button type="button" className="btn-secondary" onClick={onOpenBadges}>
          Rozetler ({unlockedBadgesCount}/{BADGES.length})
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={onToggleTheme}
          aria-label="Tema değiştir"
        >
          {theme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
        </button>

        {confirmingReset ? (
          <div className="reset-confirm-group">
            <button type="button" className="btn-danger" onClick={handleConfirmReset}>
              Sıfırla
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setConfirmingReset(false)}
            >
              İptal
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setConfirmingReset(true)}
          >
            İlerlemeyi sıfırla
          </button>
        )}
      </div>
    </header>
  );
}
