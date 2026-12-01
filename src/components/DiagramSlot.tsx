import { BASE_BRANCH } from '../config';

interface DiagramSlotProps {
  diagramId: string;
  title: string;
}

function ArrowDefs({ id }: { id: string }) {
  return (
    <defs>
      <marker
        id={id}
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
      </marker>
    </defs>
  );
}

export function DiagramSlot({ diagramId, title }: DiagramSlotProps) {
  const markerId = `arrow-${diagramId}`;

  return (
    <figure className="diagram-box" aria-label={`${title} mantık şeması`}>
      {diagramId === 'three-areas' ? (
        <svg viewBox="0 0 560 128" role="img" aria-label="Çalışma dizini, staging ve yerel depo akışı" className="diagram-svg">
          <ArrowDefs id={markerId} />
          <rect x="8" y="26" width="144" height="72" rx="10" className="diagram-node" />
          <text x="80" y="56" textAnchor="middle" className="diagram-text">Çalışma Dizini</text>
          <text x="80" y="76" textAnchor="middle" className="diagram-subtext">Düzenlenen dosyalar</text>

          <line x1="156" y1="62" x2="202" y2="62" className="diagram-arrow" markerEnd={`url(#${markerId})`} />
          <text x="179" y="48" textAnchor="middle" className="diagram-label">git add</text>

          <rect x="208" y="26" width="144" height="72" rx="10" className="diagram-node diagram-node-accent" />
          <text x="280" y="56" textAnchor="middle" className="diagram-text">Staging Alanı</text>
          <text x="280" y="76" textAnchor="middle" className="diagram-subtext">Hazırlık paketi</text>

          <line x1="356" y1="62" x2="402" y2="62" className="diagram-arrow" markerEnd={`url(#${markerId})`} />
          <text x="379" y="48" textAnchor="middle" className="diagram-label">git commit</text>

          <rect x="408" y="26" width="144" height="72" rx="10" className="diagram-node diagram-node-success" />
          <text x="480" y="56" textAnchor="middle" className="diagram-text">Yerel Depo</text>
          <text x="480" y="76" textAnchor="middle" className="diagram-subtext">Kalıcı geçmiş (.git)</text>
        </svg>
      ) : null}

      {diagramId === 'branches-head' ? (
        <svg viewBox="0 0 560 148" role="img" aria-label="Commit zinciri, dal etiketleri ve HEAD işaretçisi" className="diagram-svg">
          <ArrowDefs id={markerId} />
          <line x1="90" y1="88" x2="214" y2="88" className="diagram-arrow" />
          <line x1="254" y1="88" x2="378" y2="88" className="diagram-arrow" />

          <circle cx="70" cy="88" r="20" className="diagram-node" />
          <text x="70" y="93" textAnchor="middle" className="diagram-text">C1</text>

          <circle cx="234" cy="88" r="20" className="diagram-node" />
          <text x="234" y="93" textAnchor="middle" className="diagram-text">C2</text>

          <circle cx="398" cy="88" r="20" className="diagram-node diagram-node-accent" />
          <text x="398" y="93" textAnchor="middle" className="diagram-text">C3</text>

          <rect x="190" y="18" width="88" height="28" rx="6" className="diagram-node" />
          <text x="234" y="36" textAnchor="middle" className="diagram-label">{BASE_BRANCH}</text>
          <line x1="234" y1="46" x2="234" y2="64" className="diagram-arrow" markerEnd={`url(#${markerId})`} />

          <rect x="330" y="18" width="136" height="28" rx="6" className="diagram-node diagram-node-accent" />
          <text x="398" y="36" textAnchor="middle" className="diagram-label">feature/CU-000</text>
          <line x1="398" y1="46" x2="398" y2="64" className="diagram-arrow" markerEnd={`url(#${markerId})`} />

          <rect x="480" y="18" width="70" height="28" rx="6" className="diagram-node diagram-node-success" />
          <text x="515" y="36" textAnchor="middle" className="diagram-label">HEAD</text>
          <line x1="480" y1="32" x2="468" y2="32" className="diagram-arrow" markerEnd={`url(#${markerId})`} />

          <text x="280" y="136" textAnchor="middle" className="diagram-subtext">
            Dal = commit’i gösteren etiket · HEAD = şu an aktif olan dal
          </text>
        </svg>
      ) : null}

      {diagramId === 'local-remote' ? (
        <svg viewBox="0 0 560 144" role="img" aria-label="Yerel depo ile GitHub uzak deposu arasındaki push, fetch ve pull ilişkisi" className="diagram-svg">
          <ArrowDefs id={markerId} />
          <rect x="12" y="22" width="160" height="96" rx="10" className="diagram-node" />
          <text x="92" y="60" textAnchor="middle" className="diagram-text">Yerel Depo</text>
          <text x="92" y="82" textAnchor="middle" className="diagram-subtext">Senin bilgisayarın</text>

          <rect x="388" y="22" width="160" height="96" rx="10" className="diagram-node diagram-node-accent" />
          <text x="468" y="60" textAnchor="middle" className="diagram-text">GitHub (origin)</text>
          <text x="468" y="82" textAnchor="middle" className="diagram-subtext">Pratik uzak depo</text>

          <line x1="176" y1="44" x2="380" y2="44" className="diagram-arrow" markerEnd={`url(#${markerId})`} />
          <text x="280" y="36" textAnchor="middle" className="diagram-label">git push (gönder)</text>

          <line x1="384" y1="74" x2="180" y2="74" className="diagram-arrow" markerEnd={`url(#${markerId})`} />
          <text x="280" y="66" textAnchor="middle" className="diagram-label">git fetch (sadece indir)</text>

          <line x1="384" y1="104" x2="180" y2="104" className="diagram-arrow" markerEnd={`url(#${markerId})`} />
          <text x="280" y="96" textAnchor="middle" className="diagram-label">git pull = fetch + merge</text>
        </svg>
      ) : null}

      {diagramId === 'pr-flow' ? (
        <svg viewBox="0 0 560 144" role="img" aria-label="Korunan ana dal, görev dalı, Pull Request incelemesi ve squash merge akışı" className="diagram-svg">
          <ArrowDefs id={markerId} />
          <line x1="20" y1="42" x2="536" y2="42" className="diagram-arrow" />
          <rect x="14" y="12" width="128" height="24" rx="6" className="diagram-node diagram-node-error" />
          <text x="78" y="28" textAnchor="middle" className="diagram-label">{BASE_BRANCH} (korumalı)</text>

          <circle cx="96" cy="42" r="10" className="diagram-node" />
          <path d="M 104 48 Q 134 94 176 96" fill="none" className="diagram-arrow" />

          <circle cx="192" cy="96" r="10" className="diagram-node diagram-node-accent" />
          <line x1="202" y1="96" x2="246" y2="96" className="diagram-arrow" />
          <circle cx="256" cy="96" r="10" className="diagram-node diagram-node-accent" />
          <text x="224" y="124" textAnchor="middle" className="diagram-subtext">feature/CU-xxx</text>

          <rect x="296" y="74" width="132" height="44" rx="8" className="diagram-node diagram-node-accent" />
          <text x="362" y="93" textAnchor="middle" className="diagram-label">PR + 1 Onay</text>
          <text x="362" y="109" textAnchor="middle" className="diagram-subtext">Yeşil CI ✓</text>
          <line x1="266" y1="96" x2="292" y2="96" className="diagram-arrow" markerEnd={`url(#${markerId})`} />

          <path d="M 428 96 Q 468 94 484 54" fill="none" className="diagram-arrow" markerEnd={`url(#${markerId})`} />
          <circle cx="490" cy="42" r="12" className="diagram-node diagram-node-success" />
          <text x="488" y="24" textAnchor="middle" className="diagram-label">Squash (1 commit)</text>
        </svg>
      ) : null}

      {diagramId === 'merge-conflict' ? (
        <svg viewBox="0 0 560 136" role="img" aria-label="İki dalın aynı satırda çakışması ve insan kararıyla çözülmesi" className="diagram-svg">
          <ArrowDefs id={markerId} />
          <rect x="12" y="14" width="142" height="42" rx="8" className="diagram-node" />
          <text x="83" y="39" textAnchor="middle" className="diagram-label">Dal A (satır 5)</text>

          <rect x="12" y="78" width="142" height="42" rx="8" className="diagram-node" />
          <text x="83" y="103" textAnchor="middle" className="diagram-label">Dal B (satır 5)</text>

          <line x1="154" y1="35" x2="206" y2="58" className="diagram-arrow" markerEnd={`url(#${markerId})`} />
          <line x1="154" y1="99" x2="206" y2="76" className="diagram-arrow" markerEnd={`url(#${markerId})`} />

          <rect x="212" y="30" width="154" height="74" rx="10" className="diagram-node diagram-node-error" />
          <text x="289" y="56" textAnchor="middle" className="diagram-text">Çakışma</text>
          <text x="289" y="75" textAnchor="middle" className="diagram-subtext">{'<<< / === / >>>'}</text>
          <text x="289" y="93" textAnchor="middle" className="diagram-subtext">İnsan karar verir</text>

          <line x1="366" y1="67" x2="408" y2="67" className="diagram-arrow" markerEnd={`url(#${markerId})`} />

          <rect x="414" y="30" width="134" height="74" rx="10" className="diagram-node diagram-node-success" />
          <text x="481" y="60" textAnchor="middle" className="diagram-text">Merge Commit</text>
          <text x="481" y="80" textAnchor="middle" className="diagram-subtext">add + commit</text>
        </svg>
      ) : null}

      {diagramId === 'recovery-flow' ? (
        <svg viewBox="0 0 560 134" role="img" aria-label="Push edilmemiş değişiklikler için reset ve push edilmiş geçmiş için revert ayrımı" className="diagram-svg">
          <rect x="12" y="16" width="256" height="102" rx="10" className="diagram-node diagram-node-accent" />
          <text x="140" y="42" textAnchor="middle" className="diagram-text">Push Edilmedi (Yerel)</text>
          <text x="140" y="66" textAnchor="middle" className="diagram-label">restore · stash · --amend · reset</text>
          <text x="140" y="92" textAnchor="middle" className="diagram-subtext">Yalnızca sende; geçmiş düzenlenebilir</text>

          <rect x="292" y="16" width="256" height="102" rx="10" className="diagram-node diagram-node-success" />
          <text x="420" y="42" textAnchor="middle" className="diagram-text">Push Edildi (Paylaşıldı)</text>
          <text x="420" y="66" textAnchor="middle" className="diagram-label">git revert (yeni ters commit)</text>
          <text x="420" y="92" textAnchor="middle" className="diagram-subtext">Geçmişi silmez, üstüne güvenli ekler</text>
        </svg>
      ) : null}

      {diagramId === 'final-workflow' ? (
        <svg viewBox="0 0 560 104" role="img" aria-label="Final görevi beş adımlı uçtan uca akış şeması" className="diagram-svg">
          <ArrowDefs id={markerId} />
          {[
            { x: 8, label: '1. Dal Aç', accent: false },
            { x: 118, label: '2. 2 Commit', accent: false },
            { x: 228, label: '3. Çakışma', accent: true },
            { x: 338, label: '4. PR Aç', accent: true },
            { x: 448, label: '5. Temizlik', accent: false },
          ].map((step, idx) => (
            <g key={step.label}>
              <rect
                x={step.x}
                y="24"
                width="98"
                height="52"
                rx="8"
                className={
                  idx === 4
                    ? 'diagram-node diagram-node-success'
                    : step.accent
                      ? 'diagram-node diagram-node-accent'
                      : 'diagram-node'
                }
              />
              <text x={step.x + 49} y="54" textAnchor="middle" className="diagram-label">
                {step.label}
              </text>
              {idx < 4 ? (
                <line
                  x1={step.x + 98}
                  y1="50"
                  x2={step.x + 114}
                  y2="50"
                  className="diagram-arrow"
                  markerEnd={`url(#${markerId})`}
                />
              ) : null}
            </g>
          ))}
        </svg>
      ) : null}
    </figure>
  );
}
