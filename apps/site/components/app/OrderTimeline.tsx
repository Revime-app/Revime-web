import Link from 'next/link';
import type { CommandeDto, DisputeTimelineBranchStep, DisputeTimelineMainStep } from '@revime/shared';
import { deriveDisputeTimeline } from '@revime/shared';
import './order-timeline.css';

/**
 * « Suivi de la commande », as the app draws it (apps/mobile CommandeTimelineCard, 14/12/2026):
 * one track while all is well; with a dispute, the main track stops at the suspended step (red pause)
 * and a second track branches off on the right (Litige ouvert → Traitement par REVIME → Décision).
 * Same data as the app: `deriveDisputeTimeline`, so both always tell the same story.
 */
export function OrderTimeline({ c }: { c: CommandeDto }) {
  const t = deriveDisputeTimeline(c);

  const header = (
    <div className="ot-head">
      <h2 id="h-steps">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />
        </svg>
        Suivi de la commande
      </h2>
      {t.headerBadge && (
        <span className={`ot-badge ot-badge--${t.headerBadge.variant}`} data-open={t.disputeState === 'OPEN' || undefined}>
          {t.headerBadge.label}
        </span>
      )}
    </div>
  );

  if (!t.hasDispute) {
    return (
      <section className="ap-box ot" aria-labelledby="h-steps">
        {header}
        <ol className="ot-track">
          {t.mainSteps.map((s) => (
            <MainRow key={s.key} s={s} />
          ))}
        </ol>
      </section>
    );
  }

  const splitAt = Math.max(
    0,
    t.mainSteps.findIndex((s) => s.state === 'suspended' || (t.suspendedStep !== null && s.key === t.suspendedStep)),
  );
  const before = t.mainSteps.slice(0, splitAt);
  const after = t.mainSteps.slice(splitAt);
  const open = t.disputeState === 'OPEN';

  return (
    <section className="ap-box ot" aria-labelledby="h-steps">
      {header}
      {before.length > 0 && (
        <ol className="ot-track">
          {before.map((s) => (
            <MainRow key={s.key} s={s} />
          ))}
        </ol>
      )}
      <div className="ot-split" data-open={open || undefined}>
        <ol className="ot-track">
          {after.map((s) => (
            <MainRow key={s.key} s={s} />
          ))}
        </ol>
        <div className="ot-branch">
          <svg className="ot-curve" viewBox="0 0 40 34" aria-hidden="true">
            <circle cx="4" cy="4" r="3" fill="#fff" />
            <path d="M4 4 C 20 4, 18 30, 36 30" fill="none" />
          </svg>
          <ol className="ot-track ot-track--branch">
            {t.branchSteps.map((b) => (
              <BranchRow key={b.key} b={b} />
            ))}
          </ol>
        </div>
      </div>
      <p className="ot-lock">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="10.5" r="1.8" />
          <path d="M12 12.3v4" strokeLinecap="round" />
        </svg>
        {t.reference
          ? `Les échanges concernant le litige ${t.reference} sont privés avec REVIME.`
          : 'Les échanges concernant ce litige sont privés avec REVIME.'}
      </p>
      <Link href={`/commandes/${c.id}/litige`} className="ap-btn ap-btn--secondary ap-btn--block">
        Voir les détails du litige
      </Link>
    </section>
  );
}

function MainRow({ s }: { s: DisputeTimelineMainStep }) {
  return (
    <li className="ot-row" data-state={s.state}>
      <span className="ot-dot" aria-hidden="true">
        {s.state === 'done' && <Check />}
        {s.state === 'suspended' && (
          <svg viewBox="0 0 12 12" width="10" height="10"><rect x="2.5" y="2" width="2.4" height="8" rx="1" /><rect x="7.1" y="2" width="2.4" height="8" rx="1" /></svg>
        )}
        {s.state === 'closed' && (
          <svg viewBox="0 0 12 12" width="10" height="10"><path d="M3 3l6 6M9 3l-6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>
        )}
      </span>
      <span className="ot-txt">
        <strong>{s.label}</strong>
        {s.sub && <small>{s.sub}</small>}
        {s.date && <time>{s.date}</time>}
      </span>
    </li>
  );
}

function BranchRow({ b }: { b: DisputeTimelineBranchStep }) {
  return (
    <li className="ot-row" data-bstate={b.state}>
      <span className="ot-dot" aria-hidden="true">
        {b.state === 'done' && <Check />}
      </span>
      <span className="ot-txt">
        <strong>{b.label}</strong>
        {b.date && <time>{b.date}</time>}
        {b.sub && <small>{b.sub}</small>}
      </span>
    </li>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10">
      <path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
