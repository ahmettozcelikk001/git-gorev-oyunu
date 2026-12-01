import { describe, expect, it } from 'vitest';
import type { LevelData } from '../types/level';
import {
  completeTask,
  createInitialProgress,
  HINT_PENALTY,
  LEVEL_COMPLETION_BONUS,
  revealHint,
  revealSolution,
  SOLUTION_PENALTY,
} from './scoring';

const sampleLevel: LevelData = {
  id: 1,
  slug: 'sample',
  title: 'Örnek',
  subtitle: 'Test seviyesi',
  logicTitle: 'Mantık',
  logicExplanation: 'Açıklama',
  diagramId: 'three-areas',
  commands: [],
  tasks: [
    {
      id: 't1',
      type: 'paste',
      title: 'Paste görevi',
      description: 'Açıklama',
      validatorId: 'demo-non-empty',
    },
    {
      id: 't2',
      type: 'quiz',
      title: 'Quiz görevi',
      description: 'Açıklama',
      question: 'Soru?',
      options: ['A', 'B'],
      correctIndex: 0,
      explanation: 'Doğru',
    },
  ],
  summaryPoints: ['Özet'],
  badgeId: 'first-commit',
};

describe('scoring', () => {
  it('awards task points only once even if completed repeatedly', () => {
    const initial = createInitialProgress();
    const first = completeTask(initial, sampleLevel, 't1');
    expect(first.pointsAwarded).toBe(20);
    expect(first.state.score).toBe(20);
    expect(first.levelCompletedNow).toBe(false);

    const repeat = completeTask(first.state, sampleLevel, 't1');
    expect(repeat.pointsAwarded).toBe(0);
    expect(repeat.state.score).toBe(20);
  });

  it('awards level completion bonus and unlocks badge when last task completes', () => {
    let state = createInitialProgress();
    state = completeTask(state, sampleLevel, 't1').state;

    const finalResult = completeTask(state, sampleLevel, 't2');
    expect(finalResult.levelCompletedNow).toBe(true);
    expect(finalResult.pointsAwarded).toBe(10 + LEVEL_COMPLETION_BONUS);
    expect(finalResult.state.score).toBe(20 + 10 + LEVEL_COMPLETION_BONUS);
    expect(finalResult.state.completedLevels).toContain(1);
    expect(finalResult.state.unlockedBadges).toContain('first-commit');
  });

  it('deducts hint and solution penalties once and never goes below zero', () => {
    let state = createInitialProgress();
    state = revealHint(state, 't1');
    expect(state.score).toBe(0);
    expect(state.revealedHints).toEqual(['t1']);

    state = { ...state, score: 25 };
    state = revealHint(state, 't1'); // already revealed -> no extra penalty
    expect(state.score).toBe(25);

    state = revealHint(state, 't2');
    expect(state.score).toBe(25 - HINT_PENALTY);

    state = revealSolution(state, 't2');
    expect(state.score).toBe(25 - HINT_PENALTY - SOLUTION_PENALTY);

    state = revealSolution(state, 't2'); // already revealed -> no extra penalty
    expect(state.score).toBe(25 - HINT_PENALTY - SOLUTION_PENALTY);
  });

  it('supports pointsOverride when completing a task via self fallback', () => {
    const initial = createInitialProgress();
    const res = completeTask(initial, sampleLevel, 't1', 5);
    expect(res.pointsAwarded).toBe(5);
    expect(res.state.score).toBe(5);
    expect(res.state.completedTasks).toContain('t1');
  });
});
