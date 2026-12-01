import type { BadgeId, LevelData, Task, TaskType } from '../types/level';

export const DEFAULT_TASK_POINTS: Record<TaskType, number> = {
  quiz: 10,
  paste: 20,
  github: 30,
  self: 5,
};

export const HINT_PENALTY = 3;
export const SOLUTION_PENALTY = 10;
export const LEVEL_COMPLETION_BONUS = 20;

export interface ProgressState {
  score: number;
  completedTasks: string[];
  completedLevels: number[];
  revealedHints: string[];
  revealedSolutions: string[];
  unlockedBadges: BadgeId[];
  currentLevelId: number;
}

export function createInitialProgress(): ProgressState {
  return {
    score: 0,
    completedTasks: [],
    completedLevels: [],
    revealedHints: [],
    revealedSolutions: [],
    unlockedBadges: [],
    currentLevelId: 1,
  };
}

export function getTaskPoints(task: Pick<Task, 'type' | 'points'>): number {
  return task.points ?? DEFAULT_TASK_POINTS[task.type];
}

export function completeTask(
  state: ProgressState,
  level: LevelData,
  taskId: string,
  pointsOverride?: number,
): { state: ProgressState; pointsAwarded: number; levelCompletedNow: boolean } {
  const task = level.tasks.find((item) => item.id === taskId);
  if (!task || state.completedTasks.includes(taskId)) {
    return { state, pointsAwarded: 0, levelCompletedNow: false };
  }

  const nextCompletedTasks = [...state.completedTasks, taskId];
  let addedPoints = pointsOverride ?? getTaskPoints(task);

  const allLevelTasksDone =
    level.tasks.length > 0 &&
    level.tasks.every((item) => nextCompletedTasks.includes(item.id));

  let nextCompletedLevels = state.completedLevels;
  let nextBadges = state.unlockedBadges;
  let levelCompletedNow = false;

  if (allLevelTasksDone && !state.completedLevels.includes(level.id)) {
    nextCompletedLevels = [...state.completedLevels, level.id];
    addedPoints += LEVEL_COMPLETION_BONUS;
    levelCompletedNow = true;

    if (level.badgeId && !nextBadges.includes(level.badgeId)) {
      nextBadges = [...nextBadges, level.badgeId];
    }
  }

  return {
    state: {
      ...state,
      score: state.score + addedPoints,
      completedTasks: nextCompletedTasks,
      completedLevels: nextCompletedLevels,
      unlockedBadges: nextBadges,
    },
    pointsAwarded: addedPoints,
    levelCompletedNow,
  };
}

export function revealHint(state: ProgressState, taskId: string): ProgressState {
  if (state.revealedHints.includes(taskId)) {
    return state;
  }

  return {
    ...state,
    score: Math.max(0, state.score - HINT_PENALTY),
    revealedHints: [...state.revealedHints, taskId],
  };
}

export function revealSolution(state: ProgressState, taskId: string): ProgressState {
  if (state.revealedSolutions.includes(taskId)) {
    return state;
  }

  return {
    ...state,
    score: Math.max(0, state.score - SOLUTION_PENALTY),
    revealedSolutions: [...state.revealedSolutions, taskId],
  };
}
