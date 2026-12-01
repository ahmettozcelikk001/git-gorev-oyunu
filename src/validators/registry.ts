import { validateConflictResolved } from './conflictResolved';
import { validateGitBranch } from './gitBranch';
import { validateGitLogOneline } from './gitLog';
import { validateGitLogGraph } from './gitLogGraph';
import { validateGitRemote } from './gitRemote';
import { validateGitStatus } from './gitStatus';
import { validateGitVersion } from './gitVersion';
import {
  validateBranchDeleted,
  validateGitRevertLog,
  validateGitStashPop,
} from './recoveryValidators';
import { validateRejectedPush } from './rejectedPush';
import {
  sanitizeTerminalOutput,
  type PasteValidator,
  type ValidationResult,
} from './types';

export { sanitizeTerminalOutput, type PasteValidator, type ValidationResult };

const validators: Record<string, PasteValidator> = {
  'git-version': validateGitVersion,
  'git-log-oneline': validateGitLogOneline,
  'git-branch': validateGitBranch,
  'git-remote-v': validateGitRemote,
  'git-status': validateGitStatus,
  'rejected-push': validateRejectedPush,
  'conflict-resolved': validateConflictResolved,
  'git-log-graph': validateGitLogGraph,
  'git-stash-pop': validateGitStashPop,
  'git-revert-log': validateGitRevertLog,
  'git-branch-deleted': validateBranchDeleted,
};

export function hasPasteValidator(validatorId: string): boolean {
  return Object.prototype.hasOwnProperty.call(validators, validatorId);
}

export function runPasteValidator(
  validatorId: string,
  rawInput: string,
  params?: Record<string, unknown>,
): ValidationResult {
  const validator = validators[validatorId];
  if (!validator) {
    const cleaned = sanitizeTerminalOutput(rawInput);
    if (!cleaned) {
      return {
        ok: false,
        message: 'Çıktı boş görünüyor. Önce terminal çıktısını yapıştır.',
      };
    }
    return {
      ok: false,
      message: `"${validatorId}" doğrulayıcısı kayıtlı değil.`,
    };
  }

  return validator(rawInput, params);
}
