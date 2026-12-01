import { describe, expect, it } from 'vitest';
import { BASE_BRANCH, PRACTICE_REPO } from './config';

describe('config', () => {
  it('defines a practice repository in owner/repo format', () => {
    expect(PRACTICE_REPO).toMatch(/^[^/\s]+\/[^/\s]+$/);
  });

  it('defines a non-empty base branch', () => {
    expect(BASE_BRANCH.trim().length).toBeGreaterThan(0);
  });
});
