import { describe, expect, it } from 'vitest';
import { hasPasteValidator } from '../validators/registry';
import { LEVELS } from './index';

describe('levels JSON schema', () => {
  it('loads all 7 levels in order', () => {
    expect(LEVELS).toHaveLength(7);
    expect(LEVELS.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('ensures every level has required fields and unique task IDs', () => {
    const taskIds = new Set<string>();

    for (const level of LEVELS) {
      expect(level.title.trim().length).toBeGreaterThan(0);
      expect(level.logicExplanation.trim().length).toBeGreaterThan(0);
      expect(level.summaryPoints.length).toBeGreaterThan(0);
      expect(level.tasks.length).toBeGreaterThan(0);

      for (const task of level.tasks) {
        expect(taskIds.has(task.id)).toBe(false);
        taskIds.add(task.id);

        if (task.type === 'quiz') {
          expect(task.options.length).toBeGreaterThanOrEqual(2);
          expect(task.correctIndex).toBeGreaterThanOrEqual(0);
          expect(task.correctIndex).toBeLessThan(task.options.length);
          expect(task.explanation.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('wires every paste task across all 7 levels to a registered validator', () => {
    for (const level of LEVELS) {
      for (const task of level.tasks) {
        if (task.type === 'paste') {
          expect(hasPasteValidator(task.validatorId)).toBe(true);
        }
      }
    }
  });

  it('does not reference the squad real project repo in any level content', () => {
    const serialized = JSON.stringify(LEVELS).toLowerCase();
    expect(serialized).not.toContain('360°');
    expect(serialized).not.toContain('değerlendirme');
  });
});
