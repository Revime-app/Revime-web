'use client';

import { useEffect, useRef, useState } from 'react';
import { stripSupportPrefix, type DisputeAttachmentInput, type PartyDisputeDto } from '@revime/shared';
import { api, errorMessage } from '../../lib/client/api';
import { useApi } from '../../lib/client/use-api';
import { signDisputeFile } from '../../lib/client/dispute';
import { safeHref } from '../../lib/safe-url';
import { Loader } from './ui';
import './dispute-space.css';

/**
 * The private space with REVIME about a dispute, as the app draws it (apps/mobile DisputeSpace,
 * 14/12/2026): reference and status, motif, the « espace privé » notice, a chat with date separators
 * (yours on the right, REVIME on the left) and a composer « Écrivez à REVIME… ». Used by the
 * « Litige » tab of a conversation and by /commandes/[id]/litige.
 */
const STATUS: Record<string, { label: string; tone: 'red' | 'navy' | 'green' | 'grey' }> = {
  OPEN: { label: 'Ouvert', tone: 'red' },
  IN_REVIEW: { label: 'En cours d’examen', tone: 'navy' },
  RESOLVED_REFUNDED: { label: 'Résolu — Remboursé', tone: 'green' },
  RESOLVED_RELEASED: { label: 'Résolu — Fonds libérés', tone: 'green' },
  RESOLVED_DISMISSED: { label: 'Résolu — Rejeté', tone: 'grey' },
};
const day = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const time = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

export function DisputeSpace({
  commandeId,
  otherSide,
}: {
  commandeId: string;
  /** « Le réparateur » or « Le client »: who does NOT see these messages. */
  otherSide: string;
}) {
  const res = useApi<PartyDisputeDto>(`/commandes/${commandeId}/dispute`);
  const [body, setBody] = useState('');
  const [file, setFile] = useState<DisputeAttachmentInput | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const count = res.data?.messages.length ?? 0;

  useEffect(() => {
    if (res.data) void api.post(`/commandes/${commandeId}/dispute/read`, {}).catch(() => undefined);
  }, [res.data, commandeId]);
  useEffect(() => {
    const box = end.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [count]);

  if (res.loading) return <Loader />;
  if (!res.data) return <p className="ap-error">{res.error ?? 'Litige introuvable.'}</p>;
  const d = res.data;
  const status = STATUS[d.status] ?? { label: d.status, tone: 'grey' as const };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (busy || (!body.trim() && !file)) return;
    setBusy(true);
    setError(null);
    try {
      await api.post(`/commandes/${commandeId}/dispute/messages`, {
        ...(body.trim() ? { body: body.trim() } : {}),
        ...(file ? { attachment: file } : {}),
      });
      setBody('');
      setFile(null);
      res.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  let lastDay = '';
  return (
    <div className="ds">
      <div className="ds-head">
        <strong>Litige {d.reference}</strong>
        <span className={`ds-badge ds-badge--${status.tone}`}>{status.label}</span>
      </div>
      {d.motifLabel && <p className="ds-motif">Motif : {d.motifLabel}</p>}
      <p className="ds-private">
        <span aria-hidden="true">🔒</span>
        Cet espace est privé. Vous échangez uniquement avec REVIME. {otherSide} ne voit pas vos messages.
      </p>

      <div className="ds-list">
        {d.messages.map((m) => {
          const dt = new Date(m.createdAt);
          const label = day.format(dt);
          const sep = label !== lastDay;
          lastDay = label;
          const mine = m.author === 'me';
          return (
            <div key={m.id}>
              {sep && <p className="ds-day">{label}</p>}
              <div className={mine ? 'ds-msg ds-msg--me' : 'ds-msg ds-msg--revime'}>
                {!mine && <span className="ds-who">REVIME</span>}
                {m.body && <p>{stripSupportPrefix(m.body)}</p>}
                {m.photoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.photoUrl} alt="Pièce jointe" />
                )}
                {m.document && (
                  <a className="ds-doc" href={safeHref(m.document.url)} target="_blank" rel="noreferrer">
                    📄 {m.document.name ?? 'Document'}
                  </a>
                )}
                <time>{time.format(dt)}</time>
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>

      {d.canWrite ? (
        <form className="ds-composer" onSubmit={send}>
          {file && (
            <p className="ds-file">
              📎 {file.name}{' '}
              <button type="button" className="ap-link" onClick={() => setFile(null)}>
                Retirer
              </button>
            </p>
          )}
          {error && <p className="ap-field__error" role="alert">{error}</p>}
          <div className="ds-row">
            <label className="ds-attach" aria-label="Joindre une photo ou un PDF" title="Joindre une photo ou un PDF">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9" />
              </svg>
              <input
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    setFile(await signDisputeFile(commandeId, f));
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Le fichier n'a pas pu être envoyé.");
                  }
                }}
              />
            </label>
            <input
              className="ds-input"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Écrivez à REVIME…"
              aria-label="Votre message à REVIME"
            />
            <button className="ds-send" disabled={busy || (!body.trim() && !file)}>
              {busy ? '…' : 'Envoyer'}
            </button>
          </div>
        </form>
      ) : (
        <p className="ds-closed">Ce litige est clos.</p>
      )}
    </div>
  );
}
