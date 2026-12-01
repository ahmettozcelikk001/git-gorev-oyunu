import type { LevelData } from '../types/level';
import { CodeBlock } from './CodeBlock';
import { DiagramSlot } from './DiagramSlot';
import { FormattedText } from './FormattedText';

interface LessonPanelProps {
  level: LevelData;
}

export function LessonPanel({ level }: LessonPanelProps) {
  return (
    <section className="panel lesson-panel" aria-labelledby="lesson-heading">
      <div className="panel-eyebrow">ANLATIM</div>
      <h2 id="lesson-heading" className="panel-title">
        {level.title}
      </h2>
      <p className="panel-subtitle">{level.subtitle}</p>

      <div className="logic-card">
        <h3>
          <FormattedText text={level.logicTitle} />
        </h3>
        <p>
          <FormattedText text={level.logicExplanation} />
        </p>
        <DiagramSlot diagramId={level.diagramId} title={level.title} />
      </div>

      {level.rules && level.rules.length > 0 ? (
        <div className="rules-card">
          <h3 className="section-heading">Ekip Kuralları</h3>
          <ul className="rules-list">
            {level.rules.map((rule, index) => (
              <li key={index}>
                <FormattedText text={rule} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {level.missionTicket ? (
        <div className="ticket-card">
          <div className="ticket-header">
            <span className="ticket-id">{level.missionTicket.id}</span>
            <span className="ticket-status">{level.missionTicket.statusLabel}</span>
          </div>
          <h3 className="ticket-title">{level.missionTicket.title}</h3>
          <p className="ticket-note">
            <FormattedText text={level.missionTicket.targetRepoNote} />
          </p>
          <div className="ticket-criteria-label">Kabul Kriterleri</div>
          <ul className="rules-list">
            {level.missionTicket.acceptanceCriteria.map((criterion, index) => (
              <li key={index}>
                <FormattedText text={criterion} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="commands-section">
        <h3 className="section-heading">Komutlar ve Mantığı</h3>
        <div className="command-list">
          {level.commands.map((item) => (
            <article key={item.command} className="command-card">
              <div className="command-signature">
                <FormattedText text={`\`${item.command}\``} />
              </div>
              <dl className="command-details">
                <div className="command-detail-row">
                  <dt>Ne yapar</dt>
                  <dd>
                    <FormattedText text={item.whatItDoes} />
                  </dd>
                </div>
                <div className="command-detail-row">
                  <dt>Neden öyle</dt>
                  <dd>
                    <FormattedText text={item.whyItWorks} />
                  </dd>
                </div>
              </dl>
              {item.copyable ? <CodeBlock code={item.copyable} /> : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
