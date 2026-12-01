import { useState } from 'react';
import { BADGES } from '../game/badges';
import type { BadgeId } from '../types/level';

interface FinalCertificateCardProps {
  score: number;
  completedTasksCount: number;
  totalTasksCount: number;
  completedLevelsCount: number;
  totalLevelsCount: number;
  unlockedBadges: BadgeId[];
}

export function FinalCertificateCard({
  score,
  completedTasksCount,
  totalTasksCount,
  completedLevelsCount,
  totalLevelsCount,
  unlockedBadges,
}: FinalCertificateCardProps) {
  const [studentName, setStudentName] = useState('');
  const todayFormatted = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <section className="certificate-card" aria-labelledby="certificate-heading">
      <div className="certificate-top-row">
        <span className="certificate-eyebrow">SQUAD 02 · BAŞARI BELGESİ</span>
        <span className="certificate-date">{todayFormatted}</span>
      </div>

      <h3 id="certificate-heading" className="certificate-title">
        Git Görev Oyunu Tamamlandı!
      </h3>

      <p className="certificate-recipient">
        <strong>{studentName.trim() || 'Squad 02 Üyesi'}</strong>, Git ve GitHub uygulamalı görev
        parkurunun final aşamasını başarıyla tamamladı.
      </p>

      <div className="certificate-stats">
        <div className="certificate-stat">
          <span className="certificate-stat-label">Toplam Puan</span>
          <strong className="certificate-stat-value">{score}</strong>
        </div>
        <div className="certificate-stat">
          <span className="certificate-stat-label">Tamamlanan Seviye</span>
          <strong className="certificate-stat-value">
            {completedLevelsCount}/{totalLevelsCount}
          </strong>
        </div>
        <div className="certificate-stat">
          <span className="certificate-stat-label">Tamamlanan Görev</span>
          <strong className="certificate-stat-value">
            {completedTasksCount}/{totalTasksCount}
          </strong>
        </div>
      </div>

      <div className="certificate-badges">
        <div className="certificate-badges-label">
          Kazanılan Rozetler ({unlockedBadges.length}/{BADGES.length})
        </div>
        <div className="certificate-badge-pills">
          {BADGES.map((badge) => {
            const isEarned = unlockedBadges.includes(badge.id);
            return (
              <span
                key={badge.id}
                className={`certificate-badge-pill ${isEarned ? 'earned' : 'missing'}`}
              >
                <span aria-hidden="true">{badge.icon}</span> {badge.title}
              </span>
            );
          })}
        </div>
      </div>

      <div className="certificate-actions no-print">
        <label className="field-label" htmlFor="certificate-student-name">
          Sertifikada görünecek adın (isteğe bağlı, yalnızca bu ekranda kullanılır)
        </label>
        <div className="github-input-row">
          <input
            id="certificate-student-name"
            type="text"
            className="text-input"
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            placeholder="Ad Soyad"
            autoComplete="name"
          />
          <button
            type="button"
            className="btn-primary"
            onClick={() => window.print()}
          >
            Yazdır / PDF Kaydet
          </button>
        </div>
      </div>
    </section>
  );
}
