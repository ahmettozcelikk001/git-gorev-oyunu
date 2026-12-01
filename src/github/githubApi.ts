import { BASE_BRANCH, PRACTICE_REPO } from '../config';
import { FEATURE_BRANCH_REGEX } from '../validators/gitBranch';
import { validateCommitMessageConvention } from '../validators/gitLog';
import type { GithubTask } from '../types/level';

const GITHUB_API_BASE = 'https://api.github.com';
const CACHE_PREFIX = 'squad02-gh-cache-v1:';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 dakika
const MAX_BRANCH_INSPECTIONS = 6;

export interface SessionStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface GithubCheckOptions {
  username: string;
  branchName?: string;
  practiceRepo?: string;
  baseBranch?: string;
  forceRefresh?: boolean;
  fetchImpl?: typeof fetch;
  storage?: SessionStorageLike | null;
}

export interface GithubCheckResult {
  ok: boolean;
  message: string;
  fromCache?: boolean;
  allowSelfFallback?: boolean;
}

interface CacheEntry<T> {
  timestamp: number;
  data: T;
}

interface GithubBranch {
  name: string;
  commit: { sha: string };
}

interface GithubPullRequest {
  number: number;
  title: string;
  state: 'open' | 'closed';
  merged_at: string | null;
  user: { login: string } | null;
  head: { ref: string; sha: string };
  base: { ref: string };
}

interface GithubCommitItem {
  sha: string;
  commit: {
    message: string;
    author?: { name?: string };
  };
  author: { login: string } | null;
}

class GithubApiError extends Error {
  readonly status: number;
  readonly isRateLimit: boolean;

  constructor(message: string, status: number, isRateLimit = false) {
    super(message);
    this.status = status;
    this.isRateLimit = isRateLimit;
  }
}

function getDefaultSessionStorage(): SessionStorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readCache<T>(
  storage: SessionStorageLike | null,
  key: string,
): T | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (typeof parsed.timestamp !== 'number' || Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      storage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache<T>(
  storage: SessionStorageLike | null,
  key: string,
  data: T,
): void {
  if (!storage) return;
  try {
    const entry: CacheEntry<T> = { timestamp: Date.now(), data };
    storage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // sessionStorage kapalı veya doluysa sessizce devam et
  }
}

async function fetchGithubJson<T>(
  path: string,
  options: {
    forceRefresh: boolean;
    fetchImpl: typeof fetch;
    storage: SessionStorageLike | null;
  },
): Promise<{ data: T; fromCache: boolean }> {
  if (!options.forceRefresh) {
    const cached = readCache<T>(options.storage, path);
    if (cached !== null) {
      return { data: cached, fromCache: true };
    }
  }

  let response: Response;
  try {
    response = await options.fetchImpl(`${GITHUB_API_BASE}${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });
  } catch {
    throw new GithubApiError(
      'GitHub API’ye ağ bağlantısı kurulamadı. İnternet bağlantını kontrol edip tekrar deneyebilir ya da öz kontrolle geçebilirsin.',
      0,
    );
  }

  if (!response.ok) {
    const remaining = response.headers.get('x-ratelimit-remaining');
    const isRateLimit = response.status === 403 && remaining === '0';

    if (isRateLimit) {
      throw new GithubApiError(
        'GitHub kimlik doğrulamasız API saatlik sınırına (60 istek/saat) ulaşıldı. Bir süre sonra tekrar deneyebilir ya da bu görevi öz kontrolle geçebilirsin.',
        403,
        true,
      );
    }

    if (response.status === 404) {
      throw new GithubApiError(
        'Pratik repo GitHub üzerinde bulunamadı veya gizli (private). Repo adresini kontrol edebilir ya da bu görevi öz kontrolle geçebilirsin.',
        404,
      );
    }

    throw new GithubApiError(
      `GitHub API beklenmeyen bir yanıt döndürdü (HTTP ${response.status}). Daha sonra tekrar deneyebilir ya da bu görevi öz kontrolle geçebilirsin.`,
      response.status,
    );
  }

  const data = (await response.json()) as T;
  writeCache(options.storage, path, data);
  return { data, fromCache: false };
}

function isMergeCommitMessage(subject: string): boolean {
  return /^Merge\s+(branch|pull request|remote-tracking branch)\b/i.test(subject.trim());
}

function getCommitSubject(fullMessage: string): string {
  return fullMessage.split(/\r?\n/)[0]?.trim() ?? '';
}

export async function verifyGithubTask(
  task: Pick<GithubTask, 'checkType' | 'branchPattern'>,
  options: GithubCheckOptions,
): Promise<GithubCheckResult> {
  const username = options.username.trim().toLowerCase();
  const branchHint = options.branchName?.trim();
  const repo = (options.practiceRepo ?? PRACTICE_REPO).trim();
  const baseBranch = (options.baseBranch ?? BASE_BRANCH).trim();
  const fetchImpl = options.fetchImpl ?? fetch;
  const storage = options.storage !== undefined ? options.storage : getDefaultSessionStorage();
  const forceRefresh = Boolean(options.forceRefresh);

  if (!username) {
    return {
      ok: false,
      message: 'Önce GitHub kullanıcı adını yaz.',
    };
  }

  if (!repo || repo === 'owner/repo' || !/^[^/\s]+\/[^/\s]+$/.test(repo)) {
    return {
      ok: false,
      allowSelfFallback: true,
      message:
        'Pratik repo henüz yapılandırılmamış (`src/config.ts` içinde `PRACTICE_REPO` hâlâ varsayılan değerde). Repo sahibi pratik repoyu tanımlayana kadar bu görevi öz kontrolle geçebilirsin.',
    };
  }

  const branchRegex = task.branchPattern ? new RegExp(task.branchPattern) : FEATURE_BRANCH_REGEX;
  const reqOpts = { forceRefresh, fetchImpl, storage };

  try {
    if (task.checkType === 'branch' || task.checkType === 'commits') {
      const branchesRes = await fetchGithubJson<GithubBranch[]>(
        `/repos/${repo}/branches?per_page=100`,
        reqOpts,
      );

      const candidateBranches = branchesRes.data.filter(
        (b) => b.name !== baseBranch && branchRegex.test(b.name),
      );

      if (branchHint) {
        const exact = branchesRes.data.find((b) => b.name === branchHint);
        if (!exact) {
          return {
            ok: false,
            fromCache: branchesRes.fromCache,
            message: `\`${branchHint}\` dalı \`${repo}\` reposunda bulunamadı. Önce \`git push -u origin ${branchHint}\` çalıştırdığından emin ol.`,
          };
        }
        if (!branchRegex.test(exact.name)) {
          return {
            ok: false,
            fromCache: branchesRes.fromCache,
            message: `\`${exact.name}\` dalı \`feature/CU-<kimlik>-<kisa-ad>\` kuralına uymuyor.`,
          };
        }

        const commitsRes = await fetchGithubJson<GithubCommitItem[]>(
          `/repos/${repo}/commits?sha=${encodeURIComponent(exact.name)}&per_page=10`,
          reqOpts,
        );

        const userCommits = commitsRes.data.filter(
          (item) => item.author?.login?.toLowerCase() === username,
        );

        if (userCommits.length === 0) {
          return {
            ok: false,
            fromCache: branchesRes.fromCache && commitsRes.fromCache,
            message: `\`${exact.name}\` dalında \`${username}\` kullanıcısına ait commit bulunamadı. GitHub e-posta ayarının yerel \`user.email\` ile eşleştiğinden emin ol.`,
          };
        }

        if (task.checkType === 'commits') {
          const nonMerge = userCommits
            .map((item) => getCommitSubject(item.commit.message))
            .filter((subject) => !isMergeCommitMessage(subject));

          for (const subject of nonMerge) {
            const check = validateCommitMessageConvention(subject);
            if (!check.ok) {
              return { ok: false, message: check.message };
            }
          }
        }

        return {
          ok: true,
          fromCache: branchesRes.fromCache && commitsRes.fromCache,
          message: `Harika! \`${exact.name}\` dalı ve \`${username}\` commit’leri pratik repoda doğrulandı.`,
        };
      }

      if (candidateBranches.length === 0) {
        return {
          ok: false,
          fromCache: branchesRes.fromCache,
          message: `\`${repo}\` reposunda \`feature/CU-<kimlik>-<kisa-ad>\` kuralına uyan bir dal henüz bulunamadı.`,
        };
      }

      // Kullanıcı adını içeren dalları önce kontrol ederek API isteğini en aza indir
      const sortedCandidates = [...candidateBranches].sort((a, b) => {
        const aMatches = a.name.toLowerCase().includes(username) ? 0 : 1;
        const bMatches = b.name.toLowerCase().includes(username) ? 0 : 1;
        return aMatches - bMatches;
      });

      const toInspect = sortedCandidates.slice(0, MAX_BRANCH_INSPECTIONS);
      let allFromCache = branchesRes.fromCache;

      for (const branch of toInspect) {
        const commitsRes = await fetchGithubJson<GithubCommitItem[]>(
          `/repos/${repo}/commits?sha=${encodeURIComponent(branch.name)}&per_page=5`,
          reqOpts,
        );
        allFromCache = allFromCache && commitsRes.fromCache;

        const userCommits = commitsRes.data.filter(
          (item) => item.author?.login?.toLowerCase() === username,
        );

        if (userCommits.length > 0) {
          if (task.checkType === 'commits') {
            const nonMerge = userCommits
              .map((item) => getCommitSubject(item.commit.message))
              .filter((subject) => !isMergeCommitMessage(subject));

            for (const subject of nonMerge) {
              const check = validateCommitMessageConvention(subject);
              if (!check.ok) {
                return { ok: false, message: check.message };
              }
            }
          }

          return {
            ok: true,
            fromCache: allFromCache,
            message: `Harika! \`${branch.name}\` dalı pratik repoda doğrulandı.`,
          };
        }
      }

      return {
        ok: false,
        fromCache: allFromCache,
        message: `Pratik repoda \`${username}\` kullanıcısına ait \`feature/CU-...\` dalı bulunamadı. Dalını az önce push ettiysen "Önbelleği yenile"yi dene veya dal adını kutuya yaz.`,
      };
    }

    // checkType === 'pr' veya 'merged-pr'
    const pullsRes = await fetchGithubJson<GithubPullRequest[]>(
      `/repos/${repo}/pulls?state=all&per_page=100`,
      reqOpts,
    );

    const userPulls = pullsRes.data.filter(
      (pr) => pr.user?.login?.toLowerCase() === username,
    );

    if (userPulls.length === 0) {
      return {
        ok: false,
        fromCache: pullsRes.fromCache,
        message: `\`${repo}\` reposunda \`${username}\` kullanıcısına ait bir Pull Request bulunamadı. GitHub’dan \`${baseBranch}\` hedefine PR açtığından emin ol.`,
      };
    }

    const filteredByBranch = branchHint
      ? userPulls.filter((pr) => pr.head.ref === branchHint)
      : userPulls;

    if (branchHint && filteredByBranch.length === 0) {
      return {
        ok: false,
        fromCache: pullsRes.fromCache,
        message: `\`${branchHint}\` dalından \`${username}\` tarafından açılmış bir Pull Request bulunamadı.`,
      };
    }

    const compliantPulls = filteredByBranch.filter(
      (pr) => branchRegex.test(pr.head.ref) && pr.base.ref === baseBranch,
    );

    if (compliantPulls.length === 0) {
      const samplePr = filteredByBranch[0];
      if (!branchRegex.test(samplePr.head.ref)) {
        return {
          ok: false,
          fromCache: pullsRes.fromCache,
          message: `PR #${samplePr.number} bulundu ancak kaynak dal adı (\`${samplePr.head.ref}\`) \`feature/CU-<kimlik>-<kisa-ad>\` kuralına uymuyor.`,
        };
      }
      return {
        ok: false,
        fromCache: pullsRes.fromCache,
        message: `PR #${samplePr.number} bulundu ancak hedef dalı \`${samplePr.base.ref}\`. Hedef dal \`${baseBranch}\` olmalı.`,
      };
    }

    const selectedPr =
      compliantPulls.find((pr) => pr.merged_at !== null) ??
      compliantPulls.find((pr) => pr.state === 'open') ??
      compliantPulls[0];

    if (task.checkType === 'merged-pr' && !selectedPr.merged_at) {
      return {
        ok: false,
        fromCache: pullsRes.fromCache,
        message: `PR #${selectedPr.number} (\`${selectedPr.head.ref}\`) bulundu ancak henüz birleştirilmemiş (merged değil).`,
      };
    }

    // PR'ın commit mesajı kuralını kontrol et
    const commitsRes = await fetchGithubJson<GithubCommitItem[]>(
      `/repos/${repo}/commits?sha=${encodeURIComponent(selectedPr.head.sha)}&per_page=10`,
      reqOpts,
    );

    const authoredSubjects = commitsRes.data
      .filter((item) => item.author?.login?.toLowerCase() === username)
      .map((item) => getCommitSubject(item.commit.message))
      .filter((subject) => !isMergeCommitMessage(subject));

    if (authoredSubjects.length > 0) {
      const latestCheck = validateCommitMessageConvention(authoredSubjects[0]);
      if (!latestCheck.ok) {
        return {
          ok: false,
          fromCache: pullsRes.fromCache && commitsRes.fromCache,
          message: `PR #${selectedPr.number} bulundu ancak son commit mesajı kurala uymuyor — ${latestCheck.message}`,
        };
      }
    }

    const statusText = selectedPr.merged_at ? 'birleştirilmiş' : 'açık';
    return {
      ok: true,
      fromCache: pullsRes.fromCache && commitsRes.fromCache,
      message: `Harika! PR #${selectedPr.number} (\`${selectedPr.head.ref}\` → \`${baseBranch}\`, ${statusText}) ve commit kuralı doğrulandı!`,
    };
  } catch (error) {
    if (error instanceof GithubApiError) {
      return {
        ok: false,
        allowSelfFallback: true,
        message: error.message,
      };
    }
    return {
      ok: false,
      allowSelfFallback: true,
      message:
        'GitHub doğrulaması sırasında beklenmeyen bir hata oluştu. Daha sonra tekrar deneyebilir ya da bu görevi öz kontrolle geçebilirsin.',
    };
  }
}
