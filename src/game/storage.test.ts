import { describe, expect, it } from 'vitest';
import { createInitialProgress } from './scoring';
import {
  clearProgress,
  loadProgress,
  saveProgress,
  type StorageLike,
} from './storage';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function createBrokenStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {
      throw new Error('SecurityError');
    },
  };
}

describe('storage', () => {
  it('saves, loads, and clears progress cleanly', () => {
    const storage = createMemoryStorage();
    const state = {
      ...createInitialProgress(),
      score: 45,
      completedTasks: ['l1-demo-quiz'],
      currentLevelId: 3,
    };

    expect(saveProgress(state, storage)).toBe(true);
    expect(loadProgress(storage)).toEqual(state);

    expect(clearProgress(storage)).toBe(true);
    expect(loadProgress(storage)).toEqual(createInitialProgress());
  });

  it('does not throw when localStorage fails', () => {
    const broken = createBrokenStorage();
    expect(loadProgress(broken)).toEqual(createInitialProgress());
    expect(saveProgress(createInitialProgress(), broken)).toBe(false);
    expect(clearProgress(broken)).toBe(false);
  });

  it('recovers gracefully from corrupt JSON in storage', () => {
    const storage = createMemoryStorage();
    storage.setItem('squad02-git-oyunu-progress-v1', '{invalid json');
    expect(loadProgress(storage)).toEqual(createInitialProgress());
  });
});
