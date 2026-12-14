'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import {
  MESSAGE_BODY_MAX,
  WARRANTY_NONE,
  delayLabel,
  REPORT_REASONS,
  REPORT_REASON_LABEL,
  type ReportReason,
  type ConversationDto,
  type ConversationListItem,
  type MessageDto,
  type SendMessageInput,
} from '@revime/shared';
import { api, ApiError, errorMessage } from '../../../lib/client/api';
import { useRequireSession, useSession } from '../../../lib/client/session';
import { IconArrowLeft, IconCamera, IconMessage, IconShieldCheck } from '../../../components/app/icons';
import { Loader, euroFmt, initials } from '../../../components/app/ui';
import { DisputeSpace } from '../../../components/app/DisputeSpace';
import { safeHref, cssUrl } from '../../../lib/safe-url';

/**
 * Messages, as in the app's « Messages » tab and conversation screen (apps/mobile, never changed).
 * The app is refreshed by push notifications; the site asks again instead: every 4 s in an open
 * conversation, every 15 s for the list, and only while the tab is visible.
 */
const THREAD_MS = 4000;
const LIST_MS = 15000;

function usePoll<T>(path: string | null, every: number) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout>;
    const run = async () => {
      if (document.visibilityState === 'visible') {
        try {
          const d = await api.get<T>(path);
          if (live) {
            setData(d);
            setError(null);
          }
        } catch (e) {
          if (live) setError(errorMessage(e));
        }
      }
      if (live) timer = setTimeout(run, every);
    };
    void run();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [path, every, tick]);
  return { data, error, refresh: () => setTick((t) => t + 1), setData };
}

const time = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  return d.toDateString() === today.toDateString()
    ? d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

function List({ items, current }: { items: ConversationListItem[] | undefined; current: string | null }) {
  const { me } = useSession();
  const pro = me?.profile.activeMode === 'REPAIRER';
  if (!items) return <Loader />;
  if (items.length === 0) {
    return (
      <div className="ap-empty">
        <strong>Aucun message pour l’instant</strong>
        {pro ? (
          <>
            <span>Quand un client vous écrit ou choisit votre offre, votre conversation s’ouvre ici.</span>
            <Link href="/demandes" className="ap-btn ap-btn--secondary">Voir les demandes</Link>
          </>
        ) : (
          <>
            <span>Quand vous choisissez un réparateur ou qu’il répond à votre demande, votre conversation s’ouvre ici.</span>
            <Link href="/reparateurs" className="ap-btn ap-btn--secondary">Trouver un réparateur</Link>
          </>
        )}
      </div>
    );
  }
  return (
    <ul className="ap-inbox" aria-label="Conversations">
      {items.map((c) => (
        <li key={c.id}>
          <Link href={`/messages?c=${c.id}`} className="ap-inbox__row" aria-current={c.id === current ? 'true' : undefined}>
            {c.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.avatarUrl} alt="" className="ap-avatar" />
            ) : (
              <span className="ap-avatar" aria-hidden="true">{initials(c.counterpartName)}</span>
            )}
            <span className="ap-inbox__main">
              <span className="ap-inbox__top">
                <strong>{c.counterpartName}</strong>
                <time>{time(c.lastMessageAt)}</time>
              </span>
              <span className="ap-inbox__subject">{c.subject}</span>
              <span className="ap-inbox__preview">{c.preview}</span>
            </span>
            {c.unread > 0 && <span className="ap-inbox__unread" aria-label={`${c.unread} non lu`}>{c.unread}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Bubble({ m }: { m: MessageDto }) {
  if (m.kind === 'SYSTEM') return <p className="ap-msg ap-msg--system">{m.body}</p>;
  return (
    <div className={m.mine ? 'ap-msg ap-msg--mine' : m.kind === 'SUPPORT' ? 'ap-msg ap-msg--support' : 'ap-msg'}>
      {m.kind === 'SUPPORT' && <small>Équipe REVIME</small>}
      {m.photoUrl && (
        <a href={safeHref(m.photoUrl)} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.photoUrl} alt="Photo envoyée" />
        </a>
      )}
      {m.document && (
        <a className="ap-msg__doc" href={safeHref(m.document.url)} target="_blank" rel="noreferrer">
          📄 {m.document.name}
        </a>
      )}
      {m.body && <p>{m.body}</p>}
      <time>{time(m.createdAt)}</time>
    </div>
  );
}

function Thread({ id, messagingEnabled, avatarUrl }: { id: string; messagingEnabled: boolean; avatarUrl?: string | null }) {
  const thread = usePoll<ConversationDto>(`/conversations/${id}`, THREAD_MS);
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState<'closed' | 'open' | 'report'>('closed');
  const [notice, setNotice] = useState<string | null>(null);
  const [acting, setActing] = useState(false);
  // As in the app: once an order dispute exists, « Conversation » and « Litige » tabs (14/12/2026).
  const [tab, setTab] = useState<'conversation' | 'litige'>('conversation');
  const end = useRef<HTMLDivElement>(null);
  const count = thread.data?.messages.length ?? 0;
  const readFor = useRef<string | null>(null);

  useEffect(() => {
    // Scroll only the thread, not the whole page (scrollIntoView moved the window down on phones).
    const box = end.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [count]);
  useEffect(() => {
    if (thread.data && readFor.current !== id) {
      readFor.current = id;
      api.patch(`/conversations/${id}/read`, {}).then(() => window.dispatchEvent(new Event('revime:notifs'))).catch(() => {});
    }
  }, [thread.data, id]);

  if (!thread.data) return thread.error ? <p className="ap-error">{thread.error}</p> : <Loader />;
  const t = thread.data;
  const blocked = t.blocked?.active ?? false;
  const canSend = messagingEnabled && !blocked && (text.trim().length > 0 || file !== null) && !busy;

  // The app's « … » sheet (conversation/[id].tsx): Bloquer / Débloquer, Signaler with a reason.
  async function moderate(kind: 'block' | 'unblock' | ReportReason) {
    setMenu('closed');
    setError(null);
    setNotice(null);
    setActing(true);
    try {
      if (kind === 'block') await api.post('/blocks', { userId: t.counterpartUserId });
      else if (kind === 'unblock') await api.del(`/blocks/${t.counterpartUserId}`);
      else {
        await api.post(`/conversations/${id}/report`, { reason: kind });
        setNotice('Votre signalement a été transmis à notre équipe.');
      }
      thread.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : kind === 'block'
            ? "Le blocage n'a pas pu être enregistré."
            : kind === 'unblock'
              ? "Le déblocage n'a pas pu être enregistré."
              : "Votre signalement n'a pas pu être envoyé.",
      );
    } finally {
      setActing(false);
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!canSend || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      const input: SendMessageInput = { body: text.trim() };
      if (file) {
        const contentType = file.type as 'image/jpeg' | 'image/png' | 'application/pdf';
        if (!['image/jpeg', 'image/png', 'application/pdf'].includes(contentType)) {
          throw new Error('Seuls les formats JPEG, PNG et PDF sont acceptés.');
        }
        const signed = await api.post<{ path: string; uploadUrl: string }>(`/conversations/${id}/attachments/sign`, { contentType });
        const put = await fetch(signed.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': contentType } });
        if (!put.ok) throw new Error('L’envoi de la pièce jointe a échoué. Réessayez.');
        if (contentType === 'application/pdf') {
          input.documentPath = signed.path;
          input.documentName = file.name.slice(0, 120);
          input.documentSizeBytes = file.size;
        } else input.photoPath = signed.path;
      }
      const sent = await api.post<MessageDto>(`/conversations/${id}/messages`, input);
      thread.setData({ ...t, messages: [...t.messages, sent] });
      setText('');
      setFile(null);
    } catch (err) {
      setError(err instanceof Error && !('code' in err) ? err.message : errorMessage(err));
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  return (
    <section className="ap-thread" aria-label={`Conversation avec ${t.counterpartName}`}>
      <header className="ap-thread__head">
        <Link href="/messages" className="ap-thread__back ap-only-narrow" aria-label="Toutes les conversations">
          <IconArrowLeft size={20} />
        </Link>
        {avatarUrl && safeHref(avatarUrl) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={safeHref(avatarUrl)!} alt="" className="ap-avatar" />
        ) : (
          <span className="ap-avatar" aria-hidden="true">{initials(t.counterpartName)}</span>
        )}
        <div>
          <strong>
            {t.counterpartIsRepairer ? <Link href={`/reparateurs/${t.counterpartUserId}`}>{t.counterpartName}</Link> : t.counterpartName}
          </strong>
          <span>{t.subject}</span>
        </div>
        <div className="ap-thread__menu">
          <button
            type="button"
            className="ap-iconbtn"
            aria-label="Plus d'options"
            aria-expanded={menu !== 'closed'}
            onClick={() => setMenu(menu === 'closed' ? 'open' : 'closed')}
            disabled={acting}
          >
            ⋯
          </button>
          {menu === 'open' && (
            <div className="ap-popmenu" role="menu">
              <button type="button" role="menuitem" onClick={() => void moderate(t.blocked?.byMe ? 'unblock' : 'block')}>
                {t.blocked?.byMe ? 'Débloquer' : 'Bloquer'}
              </button>
              <button type="button" role="menuitem" onClick={() => setMenu('report')}>
                Signaler
              </button>
            </div>
          )}
          {menu === 'report' && (
            <div className="ap-popmenu" role="menu" aria-label="Motif du signalement">
              <p>Pourquoi signalez-vous cette conversation ?</p>
              {REPORT_REASONS.map((r) => (
                <button key={r} type="button" role="menuitem" onClick={() => void moderate(r)}>
                  {REPORT_REASON_LABEL[r]}
                </button>
              ))}
              <button type="button" role="menuitem" className="ap-popmenu__muted" onClick={() => setMenu('closed')}>
                Annuler
              </button>
            </div>
          )}
        </div>
      </header>
      {t.dispute && (
        <div className="ap-thread__tabs" role="tablist" aria-label="Conversation ou litige">
          <button type="button" role="tab" aria-selected={tab === 'conversation'} onClick={() => setTab('conversation')}>
            Conversation
          </button>
          <button type="button" role="tab" aria-selected={tab === 'litige'} data-litige onClick={() => setTab('litige')}>
            Litige{t.dispute.unread && <span className="ap-thread__tabdot" aria-label="non lu" />}
          </button>
        </div>
      )}
      {t.dispute && tab === 'litige' ? (
        <div className="ap-thread__dispute">
          <DisputeSpace commandeId={t.dispute.commandeId} otherSide={t.counterpartIsRepairer ? 'Le réparateur' : 'Le client'} />
        </div>
      ) : (
      <>
      {notice && <p className="ap-published" role="status">{notice}</p>}
      {error && blocked && <p className="ap-error" role="alert">{error}</p>}

      {/* As in the app's conversation: once paid, the order's card (number, state, total) opening the
          order page; before, the « Offre concernée » summary. The old « Voir la demande » button
          opened the client's page for everyone, a « Ressource introuvable » on the réparateur's side. */}
      {t.transaction ? (
        <Link href={`/commandes/${t.transaction.commandeId}`} className="ap-thread__tx">
          <span className="ap-thread__txtop">
            <span className="ap-thread__txnum">{t.transaction.orderNumber || 'COMMANDE'}</span>
            {(() => {
              const b = txBadge(t.transaction);
              return <span className="ap-thread__txbadge" style={{ background: b.bg, color: b.color }}>{b.label}</span>;
            })()}
          </span>
          <span className="ap-thread__txbody">
            <strong>{t.transaction.title}</strong>
            <strong>{euroFmt(t.transaction.totalCents)}</strong>
          </span>
          <span className="ap-thread__txcta">Voir les détails de la transaction ›</span>
        </Link>
      ) : t.offerRecap ? (
        <div className="ap-thread__recap ap-thread__recap--card">
          <span className="ap-thread__recaplabel">Offre concernée</span>
          <strong>{t.offerRecap.object}</strong>
          <span>
            {euroFmt(t.offerRecap.priceCents)} · sous {delayLabel(t.offerRecap.delayHours)}
            {t.offerRecap.warrantyLabel && t.offerRecap.warrantyLabel !== WARRANTY_NONE ? ` · Garantie ${t.offerRecap.warrantyLabel}` : ''}
          </span>
          {t.demandeId && <Link href={`/demandes/${t.demandeId}`} className="ap-link">Voir la demande</Link>}
        </div>
      ) : null}

      <div className="ap-thread__body">
        <p className="ap-msg ap-msg--system">
          <IconShieldCheck size={14} /> Restez sur REVIME pour payer et échanger : c’est ce qui vous protège.
        </p>
        {t.messages.map((m) => (
          <Bubble key={m.id} m={m} />
        ))}
        <div ref={end} />
      </div>

      {blocked ? (
        <p className="ap-thread__closed">
          {t.blocked.byMe ? 'Vous avez bloqué cette personne.' : 'Vous ne pouvez plus échanger avec cette personne.'}
          {t.blocked.byMe && (
            <>
              {' '}
              <button type="button" className="ap-link" onClick={() => void moderate('unblock')} disabled={acting}>
                Débloquer
              </button>
            </>
          )}
        </p>
      ) : !messagingEnabled ? (
        <p className="ap-thread__closed">La messagerie est momentanément indisponible. Réessayez un peu plus tard.</p>
      ) : (
        <form className="ap-composer" onSubmit={send}>
          {error && <p className="ap-error" role="alert">{error}</p>}
          {file && (
            <p className="ap-composer__file">
              {file.name}{' '}
              <button type="button" className="ap-link" onClick={() => setFile(null)}>Retirer</button>
            </p>
          )}
          <div className="ap-composer__row">
            <label className="ap-composer__attach" aria-label="Joindre une photo ou un PDF">
              <IconCamera size={20} />
              <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} hidden />
            </label>
            <textarea
              value={text}
              maxLength={MESSAGE_BODY_MAX}
              rows={1}
              placeholder="Votre message"
              aria-label="Votre message"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <button className="ap-btn ap-btn--primary" disabled={!canSend}>
              {busy ? 'Envoi…' : 'Envoyer'}
            </button>
          </div>
        </form>
      )}
      </>
      )}
    </section>
  );
}

function Inbox() {
  const me = useRequireSession();
  const current = useSearchParams().get('c');
  const polled = usePoll<ConversationListItem[]>(me ? '/conversations' : null, LIST_MS);
  // The open conversation is read as soon as it shows: no unread dot on it until the next poll catches up.
  const list = { ...polled, data: polled.data?.map((c) => (c.id === current ? { ...c, unread: 0 } : c)) };
  const router = useRouter();
  const [onlyUnread, setOnlyUnread] = useState(false);
  const unreadCount = (list.data ?? []).filter((c) => c.unread > 0).length;
  const shown = onlyUnread ? list.data?.filter((c) => c.unread > 0) : list.data;

  // Desktop: open the latest conversation rather than an empty right pane.
  useEffect(() => {
    if (!current && list.data?.length && window.matchMedia('(min-width: 960px)').matches) {
      router.replace(`/messages?c=${list.data[0]!.id}`);
    }
  }, [current, list.data, router]);

  if (!me) return <Loader />;
  return (
    <div className="ap-page ap-messages" data-open={current ? '' : undefined}>
      <aside className="ap-messages__list">
        <h1>Messages</h1>
        <div className="v3-chips" role="tablist" aria-label="Filtrer les conversations">
          <button type="button" role="tab" aria-selected={!onlyUnread} onClick={() => setOnlyUnread(false)}>Tous</button>
          <button type="button" role="tab" aria-selected={onlyUnread} onClick={() => setOnlyUnread(true)}>
            Non lus{unreadCount > 0 ? ` · ${unreadCount}` : ''}
          </button>
        </div>
        {list.error && !list.data ? <p className="ap-error">{list.error}</p> : <List items={shown} current={current} />}
      </aside>
      <div className="ap-messages__thread">
        {current ? (
          <Thread key={current} id={current} messagingEnabled={me.messagingEnabled ?? true} avatarUrl={list.data?.find((c) => c.id === current)?.avatarUrl} />
        ) : (
          <div className="ap-empty ap-only-wide">
            <IconMessage size={28} />
            <strong>Choisissez une conversation</strong>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<Loader />}>
      <Inbox />
    </Suspense>
  );
}

/** The app's `getTxBadge` (conversation-tx.ts): the order's state on the conversation card. */
function txBadge(tx: { status: string; step: string | null; disputeOpen: boolean }): { label: string; bg: string; color: string } {
  if (tx.disputeOpen) return { label: 'Suspendue — litige', bg: '#fee2e2', color: '#b91c1c' };
  if (tx.status === 'REFUNDED') return { label: 'Remboursée', bg: '#fee2e2', color: '#b91c1c' };
  if (tx.status === 'ABANDONED') return { label: 'Annulée', bg: '#f3f4f6', color: '#6b7280' };
  if (tx.status === 'PENDING_PAYMENT') return { label: 'Paiement en attente', bg: '#fef3c7', color: '#b45309' };
  switch (tx.step) {
    case 'RELEASED': return { label: 'Fonds débloqués', bg: '#dcfce7', color: '#15803d' };
    case 'AWAITING_VALIDATION': return { label: 'Validation client', bg: '#fef3c7', color: '#b45309' };
    case 'REPAIR_DONE': return { label: 'Réparation terminée', bg: '#dcfce7', color: '#15803d' };
    case 'REPAIR_STARTED': return { label: 'Réparation en cours', bg: '#e0e7ff', color: '#3730a3' };
    case 'PARCEL_SENT': return { label: 'Colis envoyé', bg: '#e0f2fe', color: '#0369a1' };
    case 'PARCEL_RECEIVED': return { label: 'Colis reçu', bg: '#e0f2fe', color: '#0369a1' };
    case 'RETURN_SENT': return { label: 'Colis retour envoyé', bg: '#e0f2fe', color: '#0369a1' };
    case 'RETURN_RECEIVED': return { label: 'Colis retour reçu', bg: '#e0f2fe', color: '#0369a1' };
    default: return { label: 'Paiement effectué', bg: '#dcfce7', color: '#15803d' };
  }
}
