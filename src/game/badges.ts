import type { BadgeId } from '../types/level';

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
  icon: string;
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-commit',
    title: 'İlk Commit',
    description: 'Seviye 1 görevlerini tamamlayıp ilk commit akışını öğrendin.',
    icon: '●',
  },
  {
    id: 'first-pr',
    title: 'İlk PR',
    description: 'Seviye 4’te ekip kurallarına uygun dal ve Pull Request akışını tamamladın.',
    icon: '⎇',
  },
  {
    id: 'conflict-solver',
    title: 'Çakışma Çözücü',
    description: 'Seviye 5’te birleştirme çakışmasını başarıyla çözdün.',
    icon: '⚡',
  },
  {
    id: 'recovery-master',
    title: 'Kurtarma Ustası',
    description: 'Seviye 6’daki geri alma ve kurtarma görevlerini bitirdin.',
    icon: '↺',
  },
  {
    id: 'final-finisher',
    title: 'Finali Bitiren',
    description: 'Seviye 7 final görevini tamamlayarak tüm parkuru bitirdin.',
    icon: '★',
  },
];
