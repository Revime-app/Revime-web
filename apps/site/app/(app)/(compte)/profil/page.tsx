'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BUSINESS_REQUIRED_AT_CAP_TEXT, type DemandeListItem, type MyParticularQuotaResponse, type RepairerProfileDto } from '@revime/shared';
import { useRequireSession, useSession } from '../../../../lib/client/session';
import { useApi } from '../../../../lib/client/use-api';
import { useConnectStart, useRepairerJourney } from '../../../../lib/client/journey';
import { ACCOUNT_LINKS, PRO_LINKS } from '../../../../components/app/AccountNav';
import { IconBadgeCheck, IconChevronRight, IconLogout } from '../../../../components/app/icons';
import { Loader, initials } from '../../../../components/app/ui';
import { ModeSwitch } from '../../../../components/app/ModeSwitch';
import { AvatarEditor } from '../../../../components/app/PhotoUpload';
import { SettingsRow, SettingsSection } from '../../../../components/app/Settings';

/**
 * The app's Profil tab ((tabs)/profil.tsx): the identity band in the mode's colour (red for a client,
 * Bleu Ink for a réparateur), the verifications, the réparateur's setup, zone, identity, company and
 * payouts, the shortcuts, then the account.
 */
function RepairerBlocks() {
  const { me } = useSession();
  const { loading, journey, connect, verificationLabel } = useRepairerJourney();
  const payouts = useConnectStart();
  const quota = useApi<MyParticularQuotaResponse>(
    me?.repairer?.kind === 'INDIVIDUAL' ? '/users/me/particular-quota' : null,
  );
  if (!me?.repairer) return null;
  const r = me.repairer;
  const identityOk = me.profile.verificationLevel === 'IDENTITY' || me.profile.verificationLevel === 'BUSINESS';
  const atCap = quota.data?.quota?.standing === 'REACHED';
  const connectLabel = connect?.transfersActive ? 'Activés' : connect?.status ? 'À compléter' : 'Non configurés';

  return (
    <>
      {!loading && journey && !journey.complete && (
        <Link href="/statut-verification" className="ap-setup">
          <span className="ap-setup__text">
            <strong>Terminez votre configuration</strong>
            <span>
              {journey.completed} étape{journey.completed > 1 ? 's' : ''} sur {journey.total} · environ {journey.minutesLeft} min
            </span>
          </span>
          <span className="ap-setup__bar" aria-hidden="true">
            <span style={{ width: `${(journey.completed / Math.max(journey.total, 1)) * 100}%` }} />
          </span>
          <IconChevronRight size={18} />
        </Link>
      )}

      <SettingsSection title="Zone d'intervention">
        <SettingsRow
          label="Code postal"
          value={r.postalCode ? [r.postalCode, r.serviceAreaLabel].filter(Boolean).join(' · ') : 'Non renseigné'}
          href="/profil-pro#zone"
        />
      </SettingsSection>

      <SettingsSection title="Mon identité">
        <SettingsRow label="Vérification d'identité" value={verificationLabel ?? '…'} href="/statut-verification" />
      </SettingsSection>

      {r.kind === 'INDIVIDUAL' && quota.data?.quota && (
        <SettingsSection title="Plafond particulier">
          <SettingsRow
            label="Missions payées"
            value={`${quota.data.quota.missionsCount} / ${quota.data.quota.missionsMax}`}
            hint={`Montant encaissé : ${Math.floor(quota.data.quota.amountCollectedCents / 100)} € / ${Math.floor(quota.data.quota.amountMaxCents / 100)} € sur 12 mois`}
          />
        </SettingsSection>
      )}

      {(r.kind === 'PRO' || identityOk) && (
        <SettingsSection title="Mon entreprise">
          {me.profile.verificationLevel === 'BUSINESS' ? (
            <SettingsRow label="Professionnel vérifié" value="Vérifiée" href="/entreprise" />
          ) : r.kind === 'PRO' ? (
            <SettingsRow label="Professionnel vérifié" value="À vérifier" href="/entreprise" />
          ) : (
            <SettingsRow
              label="Passer en professionnel"
              value={atCap ? 'Requis' : 'Facultatif'}
              hint={atCap ? BUSINESS_REQUIRED_AT_CAP_TEXT : 'Vérifiez votre SIREN ou SIRET : badge « Professionnel vérifié » et plus de plafond de 10 missions ou 1 500 €.'}
              href="/entreprise"
            />
          )}
        </SettingsSection>
      )}

      <SettingsSection title="Informations fiscales">
        <SettingsRow label="Déclaration DAC7" value={r.fiscalCompleted ? 'Renseignée' : 'À compléter'} href="/fiscalite" />
      </SettingsSection>

      {me.connectEnabled && (
        <SettingsSection title="Mes virements">
          <SettingsRow
            label="Versements"
            value={payouts.loading ? 'Ouverture de Stripe…' : connectLabel}
            onClick={payouts.loading ? null : () => void payouts.start()}
          />
        </SettingsSection>
      )}
      {payouts.error && <p className="ap-field__error">{payouts.error}</p>}
    </>
  );
}

export default function ProfilPage() {
  const me = useRequireSession();
  const { signOut } = useSession();
  const router = useRouter();
  const pro = me?.profile.activeMode === 'REPAIRER';
  const mine = useApi<DemandeListItem[]>(me && !pro ? '/demandes/mine' : null);
  const publicProfile = useApi<RepairerProfileDto>(me && pro && me.repairer ? `/repairers/${me.id}` : null);
  if (!me) return <Loader />;
  const name = [me.firstName, me.lastName].filter(Boolean).join(' ') || me.username;
  const avatar = me.avatarUrl ?? me.image ?? null;
  const list = mine.data ?? [];
  // A demande stays IN_PROGRESS on the server after the client's validation: finished is read from
  // its order (validated, or refunded), like « Mes réparations ».
  const finished = (d: DemandeListItem) =>
    d.status === 'DONE' || d.commande?.step === 'RELEASED' || d.commande?.status === 'REFUNDED';
  const inProgress = list.filter((d) => (d.status === 'OPEN' || d.status === 'IN_PROGRESS') && !finished(d)).length;
  const done = list.filter(finished).length;
  const checks = [
    me.emailVerified && 'E-mail vérifié',
    me.phoneVerified && 'Téléphone vérifié',
    (me.profile.verificationLevel === 'IDENTITY' || me.profile.verificationLevel === 'BUSINESS') && 'Identité vérifiée',
    me.profile.verificationLevel === 'BUSINESS' && 'Professionnel vérifié',
  ].filter(Boolean) as string[];

  return (
    <div className="ap-page ap-profilepage">
      <h1 className="ap-sr">Profil</h1>
      <div className={pro ? 'v3 v3-flat v3-in v3-acc v3-promode' : 'v3 v3-flat v3-in v3-acc'}>
        <section className="pban" style={pro ? { background: '#25324f', borderRadius: 28 } : { borderRadius: 28 }}>
          <div className="in" style={{ paddingLeft: 28, paddingRight: 28 }}>
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="bigav" src={avatar} alt="" style={{ objectFit: 'cover' }} />
            ) : (
              <span className="bigav" aria-hidden="true" style={pro ? { color: '#25324f' } : undefined}>
                {initials(name)}
              </span>
            )}
            <div>
              <h2 style={{ color: '#fff', fontSize: 30 }}>{pro && me.repairer?.displayName ? me.repairer.displayName : name}</h2>
              <p style={{ marginTop: 4 }}>
                @{me.username} · {pro ? 'Réparateur' : 'Client'}
              </p>
            </div>
            {pro && publicProfile.data && (
              <div className="pstats">
                <div>
                  <strong>{publicProfile.data.repairCount}</strong>
                  <span>Réparations</span>
                </div>
                <div>
                  <strong>{publicProfile.data.rating !== null ? publicProfile.data.rating.toFixed(1).replace('.', ',') : '–'}</strong>
                  <span>Note</span>
                </div>
                <div>
                  <strong>{publicProfile.data.reviewCount}</strong>
                  <span>Avis</span>
                </div>
              </div>
            )}
            {!pro && (
              <div className="pstats">
                <div>
                  <strong>{mine.data ? list.length : '–'}</strong>
                  <span>Demandes</span>
                </div>
                <div>
                  <strong>{mine.data ? inProgress : '–'}</strong>
                  <span>En cours</span>
                </div>
                <div>
                  <strong>{mine.data ? done : '–'}</strong>
                  <span>Terminées</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {checks.length > 0 && (
          <div className="vpills">
            {checks.map((c) => (
              <span key={c} className="vp">
                <IconBadgeCheck size={18} /> {c}
              </span>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: 24, margin: '26px 0 14px' }}>Raccourcis</h2>
        <nav className={pro ? 'shg shg4 v3-stagger' : 'shg v3-stagger'} aria-label="Raccourcis">
          {(pro
            ? PRO_LINKS
            : // Six cases, comme l'onglet Profil de l'appli : « Mon profil » mène au profil public
              // (réparateur) ou aux informations personnelles (client), avec le même sous-titre.
              ACCOUNT_LINKS.map((l) =>
                l.href === '/profil'
                  ? {
                      ...l,
                      href: me.profile.repairerEnabled ? '/profil-pro' : '/parametres/personnel',
                      sub: me.profile.repairerEnabled && !me.repairer?.bio ? 'Ajoutez une description' : 'Informations personnelles',
                    }
                  : l,
              )
          ).map(({ href, label, sub, icon: Icon }) => (
              <Link key={href} href={href} className="sh card lift">
                <span className={pro ? 'sq sq-navysoft' : 'sq'}>
                  <Icon size={24} />
                </span>
                <span className="ar">
                  <IconChevronRight size={20} />
                </span>
                <h3>{label}</h3>
                <p>{sub}</p>
              </Link>
            ))}
        </nav>
      </div>

      {pro ? <RepairerBlocks /> : <AvatarEditor me={me} />}

      {/* Visible on every screen: in client mode there is no account column any more, and this is
          where one switches between client and réparateur, as in the app's Profil tab. */}
      <div className="v3-modebox">
        <h2 className="ap-eyebrow-h">Mode</h2>
        <ModeSwitch />
      </div>

      <SettingsSection title="Mon compte">
        <SettingsRow label="E-mail" value={me.email} href="/parametres/compte" />
        <SettingsRow label="Nom d’utilisateur" value={`@${me.username}`} href="/parametres/compte" />
        <SettingsRow label="Téléphone" value={me.phone ?? 'Non renseigné'} href="/parametres/compte" />
        <SettingsRow label="Paramètres" href="/parametres" />
      </SettingsSection>

      <button
        type="button"
        className="ap-btn ap-btn--secondary ap-only-mobile"
        onClick={async () => {
          await signOut();
          router.push('/');
        }}
      >
        <IconLogout size={18} /> Se déconnecter
      </button>
    </div>
  );
}
