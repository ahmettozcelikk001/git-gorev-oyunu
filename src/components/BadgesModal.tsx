import { useEffect, useRef } from 'react';
import { BADGES } from '../game/badges';
import type { BadgeId } from '../types/level';

interface BadgesModalProps {
  unlockedBadges: BadgeId[];
  onClose: () => void;
}

export function BadgesModal({ unlockedBadges, onClose }: BadgesModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="badges-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-card">
        <header className="modal-header">
          <h2 id="badges-title">
            Rozetler ({unlockedBadges.length}/{BADGES.length})
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="btn-secondary"
            onClick={onClose}
          >
            Kapat
          </button>
        </header>
        <ul className="badge-list">
          {BADGES.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id);
            return (
              <li key={badge.id} className={`badge-item ${unlocked ? 'unlocked' : 'locked'}`}>
                <span className="badge-icon" aria-hidden="true">
                  {badge.icon}
                </span>
                <div>
                  <div className="badge-title">
                    {badge.title} {unlocked ? '· Kazanıldı' : '· Kilitli'}
                  </div>
                  <p className="badge-desc">{badge.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
