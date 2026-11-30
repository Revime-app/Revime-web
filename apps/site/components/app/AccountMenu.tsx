'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useModeSwitch } from '../../lib/client/mode';
import { useSession } from '../../lib/client/session';
import { Huge } from './huge';
import { initials } from './ui';

/**
 * The round « L » at the top right, once signed in: one click opens the account menu (Mon profil,
 * Mes réparations, Paramètres, Se déconnecter), the way leboncoin or Vinted do it. It keeps the
 * top bar to four words while every personal page stays one click away.
 */
export function AccountMenu() {
  const { me, signOut } = useSession();
  const { repairerEnabled, switching, switchTo } = useModeSwitch();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!me) return null;
  const pro = me.profile.activeMode === 'REPAIRER';
  const name = [me.firstName, me.lastName].filter(Boolean).join(' ') || me.username;
  const avatar = me.avatarUrl ?? me.image ?? null;
  const onProfile = pathname === '/profil' || pathname.startsWith('/profil/');
  const links = pro
    ? [
        { href: '/profil', label: 'Mon profil', icon: 'User' },
        { href: '/mes-missions', label: 'Mes réparations', icon: 'Wrench01' },
        { href: '/statut-verification', label: 'Configuration', icon: 'CheckmarkBadge01' },
        { href: '/profil-pro', label: 'Mon profil public', icon: 'UserCheck01' },
        { href: '/favoris', label: 'Mes favoris', icon: 'Favourite' },
        { href: '/parametres', label: 'Paramètres', icon: 'Settings01' },
      ]
    : [
        { href: '/profil', label: 'Mon profil', icon: 'User' },
        { href: '/mes-demandes', label: 'Mes réparations', icon: 'Wrench01' },
        { href: '/parametres', label: 'Paramètres', icon: 'Settings01' },
      ];

  return (
    <div className="v3-me" ref={box}>
      <button
        type="button"
        className={onProfile ? 'v3-me__btn is-on' : 'v3-me__btn'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Mon compte"
        onClick={() => setOpen((o) => !o)}
      >
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt="" />
        ) : (
          <span>{initials(name)}</span>
        )}
      </button>
      {open && (
        <div className="v3-me__menu" role="menu">
          <div className="v3-me__head">
            <strong>{pro && me.repairer?.displayName ? me.repairer.displayName : name}</strong>
            <span>{pro ? 'Mode réparateur' : me.email}</span>
          </div>
          {links.map((l) => (
            <Link key={l.href} href={l.href} role="menuitem">
              <Huge name={l.icon} size={18} />
              {l.label}
            </Link>
          ))}
          {(pro || repairerEnabled) && (
            <button
              type="button"
              role="menuitem"
              disabled={Boolean(switching)}
              onClick={async () => {
                await switchTo(pro ? 'CLIENT' : 'REPAIRER');
                router.push(pro ? '/' : '/tableau-de-bord');
              }}
            >
              <Huge name={pro ? "User" : "Wrench01"} size={18} />
              {switching ? 'Changement…' : pro ? 'Passer en mode client' : 'Passer en mode réparateur'}
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            className="v3-me__out"
            onClick={async () => {
              await signOut();
              router.push('/');
            }}
          >
            <Huge name="ArrowLeft01" size={18} />
            Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}
