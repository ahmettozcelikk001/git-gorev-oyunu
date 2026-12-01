import { describe, expect, it, vi } from 'vitest';
import { verifyGithubTask, type SessionStorageLike } from './githubApi';

function createMemorySessionStorage(): SessionStorageLike {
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

function makeJsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

describe('verifyGithubTask', () => {
  it('offers self fallback when PRACTICE_REPO is still the placeholder owner/repo', async () => {
    const result = await verifyGithubTask(
      { checkType: 'branch' },
      {
        username: 'ayse',
        practiceRepo: 'owner/repo',
        storage: createMemorySessionStorage(),
      },
    );

    expect(result.ok).toBe(false);
    expect(result.allowSelfFallback).toBe(true);
    expect(result.message).toContain('PRACTICE_REPO');
  });

  it('verifies a compliant branch and caches responses in sessionStorage', async () => {
    const storage = createMemorySessionStorage();
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/branches')) {
        return makeJsonResponse([
          { name: 'main', commit: { sha: '1111111' } },
          { name: 'feature/CU-001-ayse', commit: { sha: '2222222' } },
        ]);
      }
      if (url.includes('/commits')) {
        return makeJsonResponse([
          {
            sha: '2222222',
            commit: { message: 'feat: ilk dal eklendi' },
            author: { login: 'ayse' },
          },
        ]);
      }
      return makeJsonResponse({}, 404);
    });

    const first = await verifyGithubTask(
      { checkType: 'branch' },
      {
        username: 'Ayse',
        practiceRepo: 'squad02/git-pratik',
        fetchImpl: mockFetch as unknown as typeof fetch,
        storage,
      },
    );

    expect(first.ok).toBe(true);
    expect(first.fromCache).toBe(false);
    expect(mockFetch).toHaveBeenCalledTimes(2);

    // İkinci çağrıda sessionStorage önbelleği kullanılmalı, yeni ağ isteği atılmamalı
    const second = await verifyGithubTask(
      { checkType: 'branch' },
      {
        username: 'Ayse',
        practiceRepo: 'squad02/git-pratik',
        fetchImpl: mockFetch as unknown as typeof fetch,
        storage,
      },
    );

    expect(second.ok).toBe(true);
    expect(second.fromCache).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('verifies PR branch naming, base branch, and conventional commit message', async () => {
    const storage = createMemorySessionStorage();
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/pulls')) {
        return makeJsonResponse([
          {
            number: 12,
            title: 'feat: profil eklendi',
            state: 'open',
            merged_at: null,
            user: { login: 'mehmet' },
            head: { ref: 'feature/CU-101-profil', sha: 'abcdef1' },
            base: { ref: 'main' },
          },
        ]);
      }
      if (url.includes('/commits')) {
        return makeJsonResponse([
          {
            sha: 'abcdef1',
            commit: { message: 'feat: profil karti eklendi' },
            author: { login: 'mehmet' },
          },
        ]);
      }
      return makeJsonResponse({}, 404);
    });

    const okResult = await verifyGithubTask(
      { checkType: 'pr' },
      {
        username: 'mehmet',
        practiceRepo: 'squad02/git-pratik',
        baseBranch: 'main',
        fetchImpl: mockFetch as unknown as typeof fetch,
        storage,
      },
    );

    expect(okResult.ok).toBe(true);
    expect(okResult.message).toContain('PR #12');
  });

  it('rejects PR when commit message violates team convention', async () => {
    const storage = createMemorySessionStorage();
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/pulls')) {
        return makeJsonResponse([
          {
            number: 15,
            title: 'Güncelleme',
            state: 'open',
            merged_at: null,
            user: { login: 'zeynep' },
            head: { ref: 'feature/CU-102-test', sha: '9999999' },
            base: { ref: 'main' },
          },
        ]);
      }
      return makeJsonResponse([
        {
          sha: '9999999',
          commit: { message: 'feat: Buyuk harf.' },
          author: { login: 'zeynep' },
        },
      ]);
    });

    const result = await verifyGithubTask(
      { checkType: 'pr' },
      {
        username: 'zeynep',
        practiceRepo: 'squad02/git-pratik',
        fetchImpl: mockFetch as unknown as typeof fetch,
        storage,
      },
    );

    expect(result.ok).toBe(false);
    expect(result.allowSelfFallback).toBeFalsy();
    expect(result.message).toContain('küçük harfle');
  });

  it('handles rate limit (HTTP 403 remaining=0) with clear message and self fallback', async () => {
    const mockFetch = vi.fn(async () =>
      makeJsonResponse(
        { message: 'API rate limit exceeded' },
        403,
        { 'x-ratelimit-remaining': '0' },
      ),
    );

    const result = await verifyGithubTask(
      { checkType: 'pr' },
      {
        username: 'ali',
        practiceRepo: 'squad02/git-pratik',
        fetchImpl: mockFetch as unknown as typeof fetch,
        storage: createMemorySessionStorage(),
      },
    );

    expect(result.ok).toBe(false);
    expect(result.allowSelfFallback).toBe(true);
    expect(result.message).toContain('60 istek/saat');
  });

  it('handles network failures with clear message and self fallback', async () => {
    const mockFetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });

    const result = await verifyGithubTask(
      { checkType: 'branch' },
      {
        username: 'ali',
        practiceRepo: 'squad02/git-pratik',
        fetchImpl: mockFetch as unknown as typeof fetch,
        storage: createMemorySessionStorage(),
      },
    );

    expect(result.ok).toBe(false);
    expect(result.allowSelfFallback).toBe(true);
    expect(result.message).toContain('ağ bağlantısı');
  });
});
