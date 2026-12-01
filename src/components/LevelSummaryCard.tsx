import { LEVEL_COMPLETION_BONUS } from '../game/scoring';
import type { LevelData } from '../types/level';
import { FormattedText } from './FormattedText';

interface LevelSummaryCardProps {
  level: LevelData;
  isLevelCompleted: boolean;
  hasNextLevel: boolean;
  onNextLevel: () => void;
}

export function LevelSummaryCard({
  level,
  isLevelCompleted,
  hasNextLevel,
  onNextLevel,
}: LevelSummaryCardProps) {
  return (
    <section
      className={`summary-card ${isLevelCompleted ? 'summary-card-completed' : ''}`}
      aria-labelledby="summary-heading"
    >
      <div className="summary-header">
        <h3 id="summary-heading">Bu seviyede ne öğrendik?</h3>
        {isLevelCompleted ? (
          <span className="summary-bonus-pill">
            Seviye Tamamlandı · +{LEVEL_COMPLETION_BONUS} bonus
          </span>
        ) : null}
      </div>
      <ul className="summary-list">
        {level.summaryPoints.map((point, index) => (
          <li key={index}>
            <FormattedText text={point} />
          </li>
        ))}
      </ul>
      {isLevelCompleted && hasNextLevel ? (
        <button type="button" className="btn-primary" onClick={onNextLevel}>
          Sonraki Seviyeye Geç →
        </button>
      ) : null}
    </section>
  );
}
