import type { LevelData } from '../types/level';

interface LevelNavProps {
  levels: LevelData[];
  currentLevelId: number;
  completedLevels: number[];
  onSelectLevel: (levelId: number) => void;
}

export function LevelNav({
  levels,
  currentLevelId,
  completedLevels,
  onSelectLevel,
}: LevelNavProps) {
  return (
    <nav className="level-nav" aria-label="Seviyeler">
      {levels.map((level) => {
        const isActive = level.id === currentLevelId;
        const isDone = completedLevels.includes(level.id);

        return (
          <button
            key={level.id}
            type="button"
            className={`level-tab ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectLevel(level.id)}
          >
            <span className="level-tab-num">{isDone ? '✓' : level.id}</span>
            <span>{level.title}</span>
          </button>
        );
      })}
    </nav>
  );
}
