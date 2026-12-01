import { describe, expect, it } from 'vitest';
import { validateConflictResolved } from './conflictResolved';
import { validateGitBranch } from './gitBranch';
import {
  validateCommitMessageConvention,
  validateGitLogOneline,
} from './gitLog';
import { validateGitLogGraph } from './gitLogGraph';
import { validateGitRemote } from './gitRemote';
import { validateGitStatus } from './gitStatus';
import { validateGitVersion } from './gitVersion';
import {
  validateBranchDeleted,
  validateGitRevertLog,
  validateGitStashPop,
} from './recoveryValidators';
import { hasPasteValidator, runPasteValidator, sanitizeTerminalOutput } from './registry';
import { validateRejectedPush } from './rejectedPush';

describe('sanitizeTerminalOutput', () => {
  it('strips ANSI color codes and normalizes Windows CRLF line endings', () => {
    const raw =
      '\u001b[33ma1b2c3d\u001b[0m \u001b[32m(HEAD -> main)\u001b[0m ilk commit\r\n9f8e7d6 ikinci commit\r\n';
    expect(sanitizeTerminalOutput(raw)).toBe(
      'a1b2c3d (HEAD -> main) ilk commit\n9f8e7d6 ikinci commit',
    );
  });
});

describe('validateGitVersion', () => {
  it('accepts Windows, macOS, and Linux git --version outputs', () => {
    expect(validateGitVersion('git version 2.47.0.windows.1\r\n').ok).toBe(true);
    expect(validateGitVersion('git version 2.39.3 (Apple Git-146)').ok).toBe(true);
    expect(validateGitVersion('\u001b[32mgit version 2.43.0\u001b[0m').ok).toBe(true);
  });

  it('rejects empty or non-version outputs with clear messages', () => {
    expect(validateGitVersion('   ').ok).toBe(false);
    const bad = validateGitVersion('git --version');
    expect(bad.ok).toBe(false);
    expect(bad.message).toContain('git version X.Y');
  });
});

describe('validateGitLogOneline', () => {
  it('accepts valid multi-line outputs including ref decorations and ANSI codes', () => {
    const output = [
      '\u001b[33mc3d4e5f\u001b[m \u001b[36m(HEAD -> main, feature/CU-000-deneme)\u001b[m ikinci commit',
      '\u001b[33m1a2b3c4\u001b[m ilk dosya eklendi',
    ].join('\r\n');

    expect(validateGitLogOneline(output, { minLines: 2 }).ok).toBe(true);
  });

  it('rejects when fewer commits than required', () => {
    const result = validateGitLogOneline('1a2b3c4 ilk commit', { minLines: 2 });
    expect(result.ok).toBe(false);
    expect(result.message).toContain('En az 2 commit');
  });

  it('rejects lines not matching <7+ hex> <message>', () => {
    const result = validateGitLogOneline('commit 1a2b3c4d5e6f7a8b\nAuthor: Student');
    expect(result.ok).toBe(false);
    expect(result.message).toContain('1. satır');
  });

  it('validates conventional commit message rules including Turkish lowercase', () => {
    expect(validateCommitMessageConvention('feat: giriş formu eklendi').ok).toBe(true);
    expect(validateCommitMessageConvention('fix: çakışma satırı düzeltildi').ok).toBe(true);
    expect(validateCommitMessageConvention('docs: kurulum adımları yazıldı').ok).toBe(true);

    const missingType = validateCommitMessageConvention('giriş formu eklendi');
    expect(missingType.ok).toBe(false);
    expect(missingType.message).toContain('ile başlamıyor');

    const uppercaseTurkish = validateCommitMessageConvention('feat: İlk sayfa eklendi');
    expect(uppercaseTurkish.ok).toBe(false);
    expect(uppercaseTurkish.message).toContain('küçük harfle');

    const trailingDot = validateCommitMessageConvention('chore: paketler güncellendi.');
    expect(trailingDot.ok).toBe(false);
    expect(trailingDot.message).toContain('nokta');
  });

  it('enforces conventional rules in git log when enforceConvention is enabled', () => {
    const validLog = 'a1b2c3d feat: yeni kart eklendi\n9f8e7d6 fix: kenar boşluğu düzeltildi';
    expect(validateGitLogOneline(validLog, { minLines: 2, enforceConvention: true }).ok).toBe(true);

    const invalidLog = 'a1b2c3d feat: Yeni kart eklendi\n9f8e7d6 fix: düzeltildi';
    const res = validateGitLogOneline(invalidLog, { minLines: 2, enforceConvention: true });
    expect(res.ok).toBe(false);
    expect(res.message).toContain('küçük harfle');
  });
});

describe('validateGitBranch', () => {
  it('accepts git branch output containing a valid feature/CU-<id>-<short-name> branch', () => {
    const output = '  main\r\n* \u001b[32mfeature/CU-000-deneme\u001b[m\r\n';
    expect(validateGitBranch(output).ok).toBe(true);
  });

  it('accepts alphanumeric ClickUp IDs and multi-word kebab-case names', () => {
    const output = '* feature/CU-86a42bc-giris-ekrani\n  main';
    expect(validateGitBranch(output).ok).toBe(true);
  });

  it('rejects outputs without a matching branch name', () => {
    const result = validateGitBranch('* feature/deneme\n  main');
    expect(result.ok).toBe(false);
    expect(result.message).toContain('feature/CU-');
  });
});

describe('validateGitRemote', () => {
  it('accepts HTTPS and SSH github.com origin outputs', () => {
    const httpsOutput =
      'origin\thttps://github.com/squad02/git-pratik.git (fetch)\r\norigin\thttps://github.com/squad02/git-pratik.git (push)\r\n';
    expect(validateGitRemote(httpsOutput).ok).toBe(true);

    const sshOutput =
      'origin\tgit@github.com:squad02/git-pratik.git (fetch)\norigin\tgit@github.com:squad02/git-pratik.git (push)';
    expect(validateGitRemote(sshOutput).ok).toBe(true);
  });

  it('rejects missing origin or non-GitHub URLs', () => {
    const noOrigin = validateGitRemote('upstream\thttps://github.com/org/repo.git (fetch)');
    expect(noOrigin.ok).toBe(false);
    expect(noOrigin.message).toContain('origin');

    const nonGithub = validateGitRemote('origin\thttps://gitlab.com/org/repo.git (fetch)');
    expect(nonGithub.ok).toBe(false);
    expect(nonGithub.message).toContain('github.com');
  });
});

describe('validateGitStatus', () => {
  it('validates clean working tree', () => {
    const clean = 'On branch main\r\nnothing to commit, working tree clean\r\n';
    expect(validateGitStatus(clean, { expectedState: 'clean' }).ok).toBe(true);

    const dirty = 'On branch main\nChanges not staged for commit:\n  modified: not.txt';
    expect(validateGitStatus(dirty, { expectedState: 'clean' }).ok).toBe(false);
  });

  it('validates unstaged state after git restore --staged', () => {
    const unstaged =
      'On branch main\nChanges not staged for commit:\n  (use "git add <file>..." to update)\n\tmodified:   not.txt';
    expect(validateGitStatus(unstaged, { expectedState: 'unstaged' }).ok).toBe(true);

    const stillStaged =
      'On branch main\nChanges to be committed:\n\tmodified:   not.txt';
    const res = validateGitStatus(stillStaged, { expectedState: 'unstaged' });
    expect(res.ok).toBe(false);
    expect(res.message).toContain('Changes to be committed');
  });

  it('validates staged state after git reset --soft HEAD~1', () => {
    const staged =
      'On branch main\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tmodified:   not.txt';
    expect(validateGitStatus(staged, { expectedState: 'staged' }).ok).toBe(true);

    const clean = 'On branch main\nnothing to commit, working tree clean';
    expect(validateGitStatus(clean, { expectedState: 'staged' }).ok).toBe(false);
  });
});

describe('validateRejectedPush', () => {
  it('accepts GH006, GH013, protected branch, and rule violations outputs', () => {
    const gh006 =
      'remote: error: GH006: Protected branch update failed for refs/heads/main.\r\n! [remote rejected] main -> main (protected branch hook declined)';
    expect(validateRejectedPush(gh006).ok).toBe(true);

    const gh013 =
      'remote: error: GH013: Repository rule violations found for refs/heads/main.\nremote: - Changes must be made through a pull request.';
    expect(validateRejectedPush(gh013).ok).toBe(true);

    expect(validateRejectedPush('remote: push rejected due to rule violations').ok).toBe(true);
  });

  it('rejects unrelated outputs', () => {
    const res = validateRejectedPush('Everything up-to-date');
    expect(res.ok).toBe(false);
    expect(res.message).toContain('GH013');
  });
});

describe('validateConflictResolved', () => {
  it('accepts clean resolved file content', () => {
    const resolved = 'const greeting = "Merhaba Squad 02";\nexport default greeting;\n';
    expect(validateConflictResolved(resolved).ok).toBe(true);
  });

  it('rejects files still containing conflict markers or merge error output', () => {
    const withMarkers = '<<<<<<< HEAD\nfoo\n=======\nbar\n>>>>>>> origin/senaryo/cakisma-b';
    const res = validateConflictResolved(withMarkers);
    expect(res.ok).toBe(false);
    expect(res.message).toContain('<<<<<<<');

    const terminalErr =
      'Auto-merging app.txt\nCONFLICT (content): Merge conflict in app.txt\nAutomatic merge failed; fix conflicts and then commit the result.';
    expect(validateConflictResolved(terminalErr).ok).toBe(false);
  });
});

describe('validateGitLogGraph', () => {
  it('accepts real git log --oneline --graph output with branching connectors', () => {
    const graphOutput = [
      '*   a1b2c3d (HEAD -> cakisma-calisma) fix: cakisma cozuldu',
      '|\\',
      '| * 9f8e7d6 feat: b dalinda guncelleme',
      '* | 4e5f6a7 feat: a dalinda guncelleme',
      '|/',
      '* 1a2b3c4 ilk commit',
    ].join('\r\n');

    expect(validateGitLogGraph(graphOutput, { minLines: 2 }).ok).toBe(true);
  });

  it('rejects plain git log --oneline without --graph', () => {
    const plain = 'a1b2c3d fix: cakisma cozuldu\n1a2b3c4 ilk commit';
    const res = validateGitLogGraph(plain, { minLines: 2 });
    expect(res.ok).toBe(false);
    expect(res.message).toContain('--graph');
  });
});

describe('recovery and cleanup validators', () => {
  it('validates git stash pop output', () => {
    const output =
      'On branch main\nChanges not staged for commit:\n\tmodified:   not.txt\nDropped refs/stash@{0} (a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2)\r\n';
    expect(validateGitStashPop(output).ok).toBe(true);
    expect(validateGitStashPop('Saved working directory and index state').ok).toBe(false);
  });

  it('validates git revert log output', () => {
    const output =
      '8b9c0d1 (HEAD -> main) Revert "feat: geri alinacak degisiklik"\n4e5f6a7 feat: geri alinacak degisiklik';
    expect(validateGitRevertLog(output).ok).toBe(true);

    const noRevert = '4e5f6a7 feat: ikinci\n1a2b3c4 feat: ilk';
    expect(validateGitRevertLog(noRevert).ok).toBe(false);
  });

  it('validates deleted feature branch output', () => {
    expect(
      validateBranchDeleted('Deleted branch feature/CU-999-final (was 9f8e7d6).\r\n').ok,
    ).toBe(true);
    expect(validateBranchDeleted('Deleted branch main (was 9f8e7d6).').ok).toBe(false);
  });
});

describe('validator registry', () => {
  it('registers all Level 1-7 validators', () => {
    const ids = [
      'git-version',
      'git-log-oneline',
      'git-branch',
      'git-remote-v',
      'git-status',
      'rejected-push',
      'conflict-resolved',
      'git-log-graph',
      'git-stash-pop',
      'git-revert-log',
      'git-branch-deleted',
    ];
    for (const id of ids) {
      expect(hasPasteValidator(id)).toBe(true);
    }
    expect(runPasteValidator('git-version', 'git version 2.45.1').ok).toBe(true);
  });
});
