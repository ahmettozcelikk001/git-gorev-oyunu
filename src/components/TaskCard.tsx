import { useState } from 'react';
import {
  DEFAULT_TASK_POINTS,
  getTaskPoints,
  HINT_PENALTY,
  SOLUTION_PENALTY,
} from '../game/scoring';
import { verifyGithubTask } from '../github/githubApi';
import type { Task } from '../types/level';
import { runPasteValidator } from '../validators/registry';
import { CodeBlock } from './CodeBlock';
import { FormattedText } from './FormattedText';

interface TaskCardProps {
  task: Task;
  isCompleted: boolean;
  isHintRevealed: boolean;
  isSolutionRevealed: boolean;
  onComplete: (taskId: string, pointsOverride?: number) => void;
  onRevealHint: (taskId: string) => void;
  onRevealSolution: (taskId: string) => void;
}

const TASK_TYPE_LABELS: Record<Task['type'], string> = {
  quiz: 'Quiz',
  paste: 'Terminal Çıktısı',
  github: 'GitHub',
  self: 'Öz Kontrol',
};

export function TaskCard({
  task,
  isCompleted,
  isHintRevealed,
  isSolutionRevealed,
  onComplete,
  onRevealHint,
  onRevealSolution,
}: TaskCardProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [pastedOutput, setPastedOutput] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [githubBranchName, setGithubBranchName] = useState('');
  const [isCheckingGithub, setIsCheckingGithub] = useState(false);
  const [allowSelfFallback, setAllowSelfFallback] = useState(false);
  const [usedCache, setUsedCache] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const points = getTaskPoints(task);

  function handleQuizSubmit() {
    if (task.type !== 'quiz') return;
    if (selectedOption === null) {
      setFeedback({ kind: 'error', message: 'Önce bir seçenek işaretle.' });
      return;
    }

    if (selectedOption === task.correctIndex) {
      setFeedback({ kind: 'success', message: task.explanation });
      onComplete(task.id);
      return;
    }

    const specificFeedback = task.wrongFeedback?.[selectedOption];
    setFeedback({
      kind: 'error',
      message:
        specificFeedback || 'Bu seçenek doğru değil. Anlatımdaki mantık bölümüne tekrar göz at.',
    });
  }

  function handlePasteSubmit() {
    if (task.type !== 'paste') return;
    const result = runPasteValidator(task.validatorId, pastedOutput, task.validatorParams);
    if (result.ok) {
      setFeedback({ kind: 'success', message: result.message });
      onComplete(task.id);
    } else {
      setFeedback({ kind: 'error', message: result.message });
    }
  }

  async function handleGithubSubmit(forceRefresh = false) {
    if (task.type !== 'github' || isCheckingGithub) return;

    setIsCheckingGithub(true);
    setAllowSelfFallback(false);
    setUsedCache(false);

    try {
      const result = await verifyGithubTask(task, {
        username: githubUsername,
        branchName: githubBranchName || undefined,
        forceRefresh,
      });

      setUsedCache(Boolean(result.fromCache));
      setAllowSelfFallback(Boolean(result.allowSelfFallback));

      if (result.ok) {
        setFeedback({ kind: 'success', message: result.message });
        onComplete(task.id);
      } else {
        setFeedback({ kind: 'error', message: result.message });
      }
    } finally {
      setIsCheckingGithub(false);
    }
  }

  function handleGithubSelfFallback() {
    if (isCompleted) return;
    onComplete(task.id, DEFAULT_TASK_POINTS.self);
    setAllowSelfFallback(false);
    setFeedback({
      kind: 'success',
      message: `Görev öz kontrol ile tamamlandı (+${DEFAULT_TASK_POINTS.self} puan).`,
    });
  }

  function handleSelfToggle(checked: boolean) {
    if (checked && !isCompleted) {
      onComplete(task.id);
      setFeedback({ kind: 'success', message: 'Görev işaretlendi!' });
    }
  }

  return (
    <article className={`task-card ${isCompleted ? 'task-card-done' : ''}`}>
      <header className="task-header">
        <div className="task-title-group">
          <span
            className={`task-status-icon ${isCompleted ? 'done' : ''}`}
            aria-label={isCompleted ? 'Tamamlandı' : 'Tamamlanmadı'}
          >
            {isCompleted ? '☑' : '☐'}
          </span>
          <div>
            <h3 className="task-title">
              <FormattedText text={task.title} />
            </h3>
            <span className={`task-type-pill pill-${task.type}`}>
              {TASK_TYPE_LABELS[task.type]}
            </span>
          </div>
        </div>
        <span className={`task-points ${isCompleted ? 'earned' : ''}`}>
          {isCompleted ? `✓ +${points}` : `+${points}`}
        </span>
      </header>

      <p className="task-description">
        <FormattedText text={task.description} />
      </p>

      {(task.type === 'paste' || task.type === 'github') && task.commandToRun ? (
        <div className="run-command-card">
          <CodeBlock code={task.commandToRun} label="Komutu şöyle çalıştır" />
        </div>
      ) : null}

      {task.type === 'quiz' ? (
        <div className="task-body">
          <p className="quiz-question">
            <FormattedText text={task.question} />
          </p>
          <div className="quiz-options" role="radiogroup" aria-label={task.question}>
            {task.options.map((option, index) => (
              <label
                key={index}
                className={`quiz-option ${selectedOption === index ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name={`quiz-${task.id}`}
                  checked={selectedOption === index}
                  onChange={() => setSelectedOption(index)}
                />
                <span>
                  <FormattedText text={option} />
                </span>
              </label>
            ))}
          </div>
          <button type="button" className="btn-primary" onClick={handleQuizSubmit}>
            Cevabı Kontrol Et
          </button>
        </div>
      ) : null}

      {task.type === 'paste' ? (
        <div className="task-body">
          <label className="field-label" htmlFor={`paste-${task.id}`}>
            Terminal çıktısını buraya yapıştır
          </label>
          <textarea
            id={`paste-${task.id}`}
            className="paste-textarea"
            rows={4}
            value={pastedOutput}
            onChange={(event) => setPastedOutput(event.target.value)}
            placeholder={task.placeholder ?? 'Terminal çıktısını buraya yapıştır...'}
            spellCheck={false}
          />
          <div className="task-submit-row">
            <button type="button" className="btn-primary" onClick={handlePasteSubmit}>
              Çıktıyı Kontrol Et
            </button>
            <span className="privacy-hint">
              Yalnızca tarayıcıda işlenir, hiçbir yere gönderilmez.
            </span>
          </div>
        </div>
      ) : null}

      {task.type === 'github' ? (
        <div className="task-body" aria-busy={isCheckingGithub}>
          <div className="github-fields-grid">
            <div>
              <label className="field-label" htmlFor={`gh-user-${task.id}`}>
                GitHub kullanıcı adın
              </label>
              <input
                id={`gh-user-${task.id}`}
                type="text"
                className="text-input"
                value={githubUsername}
                onChange={(event) => setGithubUsername(event.target.value)}
                placeholder="ör. kullanici-adi"
                autoComplete="username"
              />
            </div>
            <div>
              <label className="field-label" htmlFor={`gh-branch-${task.id}`}>
                Dal adı (isteğe bağlı)
              </label>
              <input
                id={`gh-branch-${task.id}`}
                type="text"
                className="text-input"
                value={githubBranchName}
                onChange={(event) => setGithubBranchName(event.target.value)}
                placeholder="ör. feature/CU-101-ilk-pr"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="task-submit-row">
            <div className="helper-buttons">
              <button
                type="button"
                className="btn-primary"
                disabled={isCheckingGithub}
                onClick={() => handleGithubSubmit(false)}
              >
                {isCheckingGithub ? 'Kontrol ediliyor...' : 'Kontrol Et'}
              </button>
              {usedCache ? (
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={isCheckingGithub}
                  onClick={() => handleGithubSubmit(true)}
                >
                  Önbelleği yenile
                </button>
              ) : null}
            </div>
            <span className="privacy-hint">
              Sonuçlar oturum boyunca önbelleğe alınır (saatlik 60 API isteği sınırı).
            </span>
          </div>
        </div>
      ) : null}

      {task.type === 'self' ? (
        <div className="task-body">
          <label className="self-checkbox-row">
            <input
              type="checkbox"
              checked={isCompleted}
              disabled={isCompleted}
              onChange={(event) => handleSelfToggle(event.target.checked)}
            />
            <span>
              <FormattedText text={task.checkboxLabel} />
            </span>
          </label>
        </div>
      ) : null}

      {feedback ? (
        <div
          className={`feedback-banner feedback-${feedback.kind}`}
          role="status"
          aria-live="polite"
        >
          <FormattedText text={feedback.message} />
          {allowSelfFallback && !isCompleted ? (
            <div className="fallback-action">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleGithubSelfFallback}
              >
                Görevi yaptım — öz kontrolle geç (+{DEFAULT_TASK_POINTS.self} puan)
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {(task.hint || task.solution) ? (
        <footer className="task-helpers">
          <div className="helper-buttons">
            {task.hint ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onRevealHint(task.id)}
              >
                {isHintRevealed ? 'İpucu açık' : `İpucu (-${HINT_PENALTY})`}
              </button>
            ) : null}
            {task.solution ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onRevealSolution(task.id)}
              >
                {isSolutionRevealed ? 'Çözüm açık' : `Çözüm (-${SOLUTION_PENALTY})`}
              </button>
            ) : null}
          </div>

          {isHintRevealed && task.hint ? (
            <div className="helper-box helper-hint">
              <strong>İpucu:</strong> <FormattedText text={task.hint} />
            </div>
          ) : null}

          {isSolutionRevealed && task.solution ? (
            <div className="helper-box helper-solution">
              <strong>Çözüm:</strong> <FormattedText text={task.solution} />
            </div>
          ) : null}
        </footer>
      ) : null}
    </article>
  );
}
