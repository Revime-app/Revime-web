'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Spotlight } from './Spotlight';
import { NotifBell } from './NotifBell';
import { usePathname } from 'next/navigation';
import { DEMO, PREPROD } from '../../lib/client/config';
import { useSession } from '../../lib/client/session';
import type { ConversationListItem, ReceivedOfferListItem, RepairerQuoteRequestItem } from '@revime/shared';
import { IconBriefcase, IconHome, IconMessage, IconPlus, IconSearch, IconUser } from './icons';
import { AccountMenu } from './AccountMenu';
import { Huge } from './huge';
import { useReveal } from './useReveal';
import { useApi } from '../../lib/client/use-api';
import '../v3/v3.css';
import { SiteFooter } from './SiteFooter';

function isOn(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * One frame for every visitor, signed in or not. On a computer, a top bar with the search, the two
 * things to browse and the account. On a phone it is the app: a slim top bar and the bottom bar
 * with the red « + » in the middle (Accueil, Recherche, +, Messages, Profil).
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { status, me, guessOut } = useSession();
  const signedIn = status === 'in';
  const loginHref = (to: string) => (signedIn ? to : `/connexion?suite=${encodeURIComponent(to)}`);
  const searching = isOn(pathname, '/reparateurs') || isOn(pathname, '/demandes');
  const pro = signedIn && me?.profile.activeMode === 'REPAIRER';
  const inAccount = ['/profil', '/mes-demandes', '/offres-recues', '/favoris', '/parametres', '/mes-propositions', '/mes-missions', '/profil-pro', '/commandes', '/notifications', '/statut-verification', '/entreprise', '/fiscalite', '/mode-reparateur', '/identite'].some((h) => isOn(pathname, h));
  /** The visitor's four doors: the same bar shape as the app, with what a visitor needs. */
  const visitorTabs = [
    { href: '/reparation', label: 'Réparations', icon: null, on: isOn(pathname, '/reparation'), cls: undefined },
    { href: '/reparateurs', label: 'Réparateurs', icon: null, on: searching, cls: undefined },
    { href: '/comment-ca-marche', label: 'Comment ça marche', icon: null, on: isOn(pathname, '/comment-ca-marche'), cls: undefined },
    { href: '/devenir-reparateur', label: 'Devenir réparateur', icon: null, on: isOn(pathname, '/devenir-reparateur'), cls: undefined },
  ];
  const counts = useHeaderCounts(signedIn, pro);
  /**
   * Signed in: the app's words (Accueil, Recherche, Messages) plus « Mes offres reçues », the
   * client's most visited place. Favoris, the bell and the account sit at the right as icons, and
   * the round avatar opens Mon profil, Mes réparations, Paramètres (validated mockup, 29/11/2026).
   */
  const memberTabs = pro
    ? [
        // Réparateur mode (validated mockup of 30/11/2026): his dashboard, the demandes near him,
        // his proposals and his messages - the app's réparateur tabs, in words.
        { href: '/tableau-de-bord', label: 'Tableau de bord', icon: IconHome, on: pathname === '/' || isOn(pathname, '/tableau-de-bord'), cls: undefined, n: 0 },
        { href: '/demandes', label: 'Demandes', icon: IconSearch, on: isOn(pathname, '/demandes'), cls: undefined, n: 0 },
        { href: '/mes-propositions', label: 'Mes propositions', icon: IconInboxH, on: isOn(pathname, '/mes-propositions'), cls: undefined, n: counts.quotes },
        { href: '/messages', label: 'Messages', icon: IconMessage, on: isOn(pathname, '/messages'), cls: undefined, n: counts.unread },
      ]
    : [
        { href: '/', label: 'Accueil', icon: IconHome, on: pathname === '/', cls: undefined, n: 0 },
        { href: '/reparateurs', label: 'Recherche', icon: IconSearch, on: searching, cls: undefined, n: 0 },
        { href: '/offres-recues', label: 'Mes offres reçues', icon: IconInboxH, on: isOn(pathname, '/offres-recues'), cls: undefined, n: counts.offers },
        { href: '/messages', label: 'Messages', icon: IconMessage, on: isOn(pathname, '/messages'), cls: undefined, n: counts.unread },
      ];

  const hidden = useHideOnScroll();
  useReveal(pathname);

  return (
    <div className="ap" data-mode={pro ? 'pro' : undefined}>
      <Spotlight />
      <div className="ap-progress" aria-hidden="true" />
      <a className="ap-skip" href="#contenu">
        Aller au contenu
      </a>
      {DEMO && <div className="ap-demo">Aperçu avec des données fictives : rien n’est envoyé.</div>}
      {PREPROD && !DEMO && (
        <div className="ap-demo ap-demo--preprod">Pré-version du site : branchée sur l’appli, les comptes, demandes et paiements sont réels.</div>
      )}

      <header className={hidden ? 'ap-header is-hidden' : 'ap-header'}>
        <div className="ap-header__in">
          <Link href="/" className="ap-logo" aria-label="REVIME, accueil">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/revime-logo.png" alt="REVIME" width={124} height={22} />
            {signedIn && <span className={pro ? 'ap-modebadge ap-modebadge--pro' : 'ap-modebadge'}>{pro ? 'Réparateur' : 'Client'}</span>}
          </Link>
          <nav className={pro ? 'ap-nav ap-nav--pro' : 'ap-nav'} aria-label="Principale">
            {(signedIn ? memberTabs : visitorTabs.map((t) => ({ ...t, n: 0 }))).map(({ href, label, icon: Icon, on, cls, n }) => (
              <Link key={label} href={href} className={cls} aria-current={on ? 'page' : undefined}>
                {Icon && <Icon size={19} />} {label}
                {n > 0 && <span className="v3-navn" aria-label={`${n} nouveau${n > 1 ? 'x' : ''}`}>{n > 9 ? '9+' : n}</span>}
              </Link>
            ))}
          </nav>
          <div className="ap-header__end">
            {signedIn && !pro && (
              <Link href="/favoris" className={isOn(pathname, '/favoris') ? 'v3-ico is-on' : 'v3-ico'} aria-label="Mes favoris" title="Mes favoris">
                <Huge name="Favourite" size={22} />
              </Link>
            )}
            <NotifBell />
            {signedIn && <AccountMenu />}
            {(status === 'out' || guessOut) && (
              <Link href={`/connexion?suite=${encodeURIComponent(pathname)}`} className="ap-login">
                Se connecter
              </Link>
            )}
            {pro ? (
              <Link href="/demandes" className="ap-btn ap-btn--primary ap-btn--pro ap-publish">
                <IconBriefcase size={18} /> Voir les demandes
              </Link>
            ) : (
              <Link href="/publier" className="ap-btn ap-btn--primary ap-publish">
                <IconPlus size={18} strokeWidth={2.6} /> Publier une demande
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="contenu" className="ap-main">
        <ScreenMotif pathname={pathname} />
        {children}
      </main>

      <SiteFooter />

      <nav className="ap-tabs" aria-label="Navigation">
        <Link href={pro ? '/tableau-de-bord' : '/'} className="ap-tab" aria-current={pathname === '/' || isOn(pathname, '/tableau-de-bord') ? 'page' : undefined}>
          <IconHome size={22} />
          <span>Accueil</span>
        </Link>
        <Link href="/demandes" className="ap-tab" aria-current={searching ? 'page' : undefined}>
          <IconSearch size={22} />
          <span>Recherche</span>
        </Link>
        {pro ? (
          <Link href="/demandes" className="ap-fab ap-fab--pro" aria-label="Voir les demandes">
            <IconBriefcase size={26} />
          </Link>
        ) : (
          <Link href="/publier" className="ap-fab" aria-label="Publier une demande">
            <IconPlus size={28} strokeWidth={2.6} />
          </Link>
        )}
        <Link href={loginHref('/messages')} className="ap-tab" aria-current={isOn(pathname, '/messages') ? 'page' : undefined}>
          <IconMessage size={22} />
          <span>Messages</span>
          {counts.unread > 0 && <span className="v3-navn ap-tab__n">{counts.unread > 9 ? '9+' : counts.unread}</span>}
        </Link>
        <Link
          href={loginHref('/profil')}
          className="ap-tab"
          aria-current={inAccount ? 'page' : undefined}
        >
          <IconUser size={22} />
          <span>Profil</span>
        </Link>
      </nav>
    </div>
  );
}

function IconInboxH({ size = 19 }: { size?: number }) {
  return <Huge name="Invoice01" size={size} />;
}

/**
 * The two numbers of the top bar: offers waiting for the client, and unread messages in the
 * current mode. Read from the same API as the app, every minute while the tab is visible, so an
 * offer that arrives on the phone shows here too.
 */
function useHeaderCounts(signedIn: boolean, pro: boolean) {
  const offers = useApi<ReceivedOfferListItem[]>(signedIn && !pro ? '/offers/received' : null, { refreshMs: 60_000 });
  const quotes = useApi<RepairerQuoteRequestItem[]>(signedIn && pro ? '/repairers/me/quote-requests' : null, { refreshMs: 60_000 });
  const convs = useApi<ConversationListItem[]>(signedIn ? '/conversations' : null, { refreshMs: 60_000 });
  const role = pro ? 'REPAIRER' : 'CLIENT';
  const unread = (convs.data ?? []).filter((c) => !c.userRole || c.userRole === role).reduce((a, c) => a + c.unread, 0);
  const quotesToAnswer = (quotes.data ?? []).filter((q) => q.status === 'OPEN' && !q.closedReason && !q.liveQuote).length;
  return { offers: offers.data?.length ?? 0, unread, quotes: quotesToAnswer };
}

/**
 * The header slides away while the page is read and comes back on the first scroll up
 * (« partially persistent header », Nielsen Norman Group): it hides after a noticeable scroll
 * down, never at the top of the page, and returns after a few pixels up.
 */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  const acc = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - last.current;
      last.current = y;
      if ((d > 0 && acc.current < 0) || (d < 0 && acc.current > 0)) acc.current = 0;
      acc.current += d;
      if (y <= 8) setHidden(false);
      else if (acc.current > 24 && y > 120) setHidden(true);
      else if (acc.current < -10) setHidden(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return hidden;
}

/**
 * The app's ScreenMotif (apps/mobile/src/components/ScreenMotif.tsx): a soft Rouge Punch blob
 * and a dotted arc behind each screen, in one of six compositions. Same shapes and opacities;
 * the composition is picked from the path so a page always wears the same one.
 */
const MOTIFS = [
  { blob: 'top:-60px;right:-50px', arc: 'bottom:90px;left:-40px', rot: 20, sweep: 210 },
  { blob: 'top:-44px;left:-40px', arc: 'top:45%;right:-48px', rot: 60, sweep: 200 },
  { blob: 'top:-60px;right:-48px', arc: 'top:-30px;left:-34px', rot: -10, sweep: 230 },
];
function ScreenMotif({ pathname }: { pathname: string }) {
  let h = 0;
  for (const c of pathname.split('/')[1] ?? '') h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const m = MOTIFS[h % MOTIFS.length]!;
  const css = (s: string) =>
    Object.fromEntries(s.split(';').map((kv) => kv.split(':') as [string, string]));
  const r = 48;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const x1 = 50 + r * Math.cos(rad(-90));
  const y1 = 50 + r * Math.sin(rad(-90));
  const x2 = 50 + r * Math.cos(rad(-90 + m.sweep));
  const y2 = 50 + r * Math.sin(rad(-90 + m.sweep));
  return (
    <div className="ap-motif" aria-hidden="true">
      <span className="ap-motif__blob" style={css(m.blob)} />
      <svg className="ap-motif__arc" style={{ ...css(m.arc), transform: `rotate(${m.rot}deg)` }} viewBox="0 0 100 100">
        <path
          d={`M ${x1} ${y1} A ${r} ${r} 0 ${m.sweep > 180 ? 1 : 0} 1 ${x2} ${y2}`}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="0.1 9"
          fill="none"
        />
      </svg>
    </div>
  );
}
