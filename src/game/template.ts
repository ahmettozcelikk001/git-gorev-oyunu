import { BASE_BRANCH, PRACTICE_REPO } from '../config';

export function resolveCommandTemplate(text: string): string {
  return text
    .replace(/\{\{PRACTICE_REPO\}\}/g, PRACTICE_REPO)
    .replace(/\{\{BASE_BRANCH\}\}/g, BASE_BRANCH);
}
