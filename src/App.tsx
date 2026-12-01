import { useEffect, useState } from 'react';
import { BadgesModal } from './components/BadgesModal';
import { FinalCertificateCard } from './components/FinalCertificateCard';
import { Header } from './components/Header';
import { LessonPanel } from './components/LessonPanel';
import { LevelNav } from './components/LevelNav';
import { LevelSummaryCard } from './components/LevelSummaryCard';
import { TaskCard } from './components/TaskCard';
import {
  completeTask,
  createInitialProgress,
  revealHint,
  revealSolution,
  type ProgressState,
} from './game/scoring';
import {
  clearProgress,
  loadProgress,
  loadTheme,
  saveProgress,
  saveTheme,
  type ThemeMode,
} from './game/storage';
import { getLevelById, LEVELS } from './levels';

export function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [showBadges, setShowBadges] = useState(false);
  const [resetEpoch, setResetEpoch] = useState(0);

  const currentLevel = getLevelById(progress.currentLevelId);
  const isCurrentLevelCompleted = progress.completedLevels.includes(currentLevel.id);
  const hasNextLevel = currentLevel.id < LEVELS.length;

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  function handleSelectLevel(levelId: number) {
    setProgress((prev) => ({
      ...prev,
      currentLevelId: levelId,
    }));
  }

  function handleCompleteTask(taskId: string, pointsOverride?: number) {
    setProgress((prev) => {
      const { state } = completeTask(prev, currentLevel, taskId, pointsOverride);
      return state;
    });
  }

  function handleRevealHint(taskId: string) {
    setProgress((prev) => revealHint(prev, taskId));
  }

  function handleRevealSolution(taskId: string) {
    setProgress((prev) => revealSolution(prev, taskId));
  }

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function handleResetProgress() {
    clearProgress();
    setProgress(createInitialProgress());
    setResetEpoch((prev) => prev + 1);
  }

  const completedInLevel = currentLevel.tasks.filter((task) =>
    progress.completedTasks.includes(task.id),
  ).length;
  const totalTasksCount = LEVELS.reduce((sum, level) => sum + level.tasks.length, 0);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        İçeriğe atla
      </a>

      <Header
        currentLevel={currentLevel}
        totalLevels={LEVELS.length}
        score={progress.score}
        unlockedBadgesCount={progress.unlockedBadges.length}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenBadges={() => setShowBadges(true)}
        onResetProgress={handleResetProgress}
      />

      <LevelNav
        levels={LEVELS}
        currentLevelId={currentLevel.id}
        completedLevels={progress.completedLevels}
        onSelectLevel={handleSelectLevel}
      />

      <main id="main-content" className="workspace-grid">
        <LessonPanel level={currentLevel} />

        <section className="panel tasks-panel" aria-labelledby="tasks-heading">
          <div className="tasks-panel-header">
            <div>
              <div className="panel-eyebrow">GÖREVLER</div>
              <h2 id="tasks-heading" className="panel-title">
                Uygulama Adımları ({completedInLevel}/{currentLevel.tasks.length})
              </h2>
            </div>
          </div>

          <p className="privacy-banner">
            Terminalden yapıştırdığın çıktılar yalnızca kendi tarayıcında kontrol edilir; hiçbir
            sunucuya gönderilmez.
          </p>

          <div className="task-list" key={`${currentLevel.id}-${resetEpoch}`}>
            {currentLevel.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                isCompleted={progress.completedTasks.includes(task.id)}
                isHintRevealed={progress.revealedHints.includes(task.id)}
                isSolutionRevealed={progress.revealedSolutions.includes(task.id)}
                onComplete={handleCompleteTask}
                onRevealHint={handleRevealHint}
                onRevealSolution={handleRevealSolution}
              />
            ))}
          </div>

          <LevelSummaryCard
            level={currentLevel}
            isLevelCompleted={isCurrentLevelCompleted}
            hasNextLevel={hasNextLevel}
            onNextLevel={() => handleSelectLevel(currentLevel.id + 1)}
          />

          {currentLevel.isFinal && isCurrentLevelCompleted ? (
            <FinalCertificateCard
              score={progress.score}
              completedTasksCount={progress.completedTasks.length}
              totalTasksCount={totalTasksCount}
              completedLevelsCount={progress.completedLevels.length}
              totalLevelsCount={LEVELS.length}
              unlockedBadges={progress.unlockedBadges}
            />
          ) : null}
        </section>
      </main>

      {showBadges ? (
        <BadgesModal
          unlockedBadges={progress.unlockedBadges}
          onClose={() => setShowBadges(false)}
        />
      ) : null}
    </div>
  );
}

export default App;
