export type TaskType = 'quiz' | 'paste' | 'github' | 'self';

export type BadgeId =
  | 'first-commit'
  | 'first-pr'
  | 'conflict-solver'
  | 'recovery-master'
  | 'final-finisher';

export interface CommandNote {
  command: string;
  whatItDoes: string;
  whyItWorks: string;
  copyable?: string;
}

export interface TaskBase {
  id: string;
  type: TaskType;
  title: string;
  description: string;
  points?: number;
  hint?: string;
  solution?: string;
  commandToRun?: string;
}

export interface QuizTask extends TaskBase {
  type: 'quiz';
  question: string;
  options: string[];
  correctIndex: number;
  wrongFeedback?: string[];
  explanation: string;
}

export interface PasteTask extends TaskBase {
  type: 'paste';
  validatorId: string;
  validatorParams?: Record<string, unknown>;
  placeholder?: string;
}

export interface GithubTask extends TaskBase {
  type: 'github';
  checkType: 'branch' | 'pr' | 'commits' | 'merged-pr';
  branchPattern?: string;
}

export interface SelfTask extends TaskBase {
  type: 'self';
  checkboxLabel: string;
}

export type Task = QuizTask | PasteTask | GithubTask | SelfTask;

export interface MissionTicket {
  id: string;
  title: string;
  statusLabel: string;
  targetRepoNote: string;
  acceptanceCriteria: string[];
}

export interface LevelData {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  logicTitle: string;
  logicExplanation: string;
  diagramId: string;
  rules?: string[];
  missionTicket?: MissionTicket;
  commands: CommandNote[];
  tasks: Task[];
  summaryPoints: string[];
  badgeId?: BadgeId;
  isFinal?: boolean;
}
