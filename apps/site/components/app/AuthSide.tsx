import { Huge } from './huge';

/**
 * The right half of the account pages, for clients and réparateurs alike: the app's banner, one
 * line that speaks to both, three promises and one card per side (approved mockup).
 */
export function AuthSide() {
  return (
    <aside className="ap-auth__side ap-auth__side--v2" aria-hidden="true">
      <div className="ap-authv2__copy">
        <p className="ap-authv2__title">Un seul compte pour faire réparer ou pour réparer.</p>
        <div className="ap-authv2__pills">
          <span><Huge name="CheckmarkBadge01" size={17} /> Profils vérifiés</span>
          <span><Huge name="SecurityCheck" size={17} /> Paiement protégé</span>
          <span><Huge name="Message01" size={17} /> Messagerie intégrée</span>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ap-authv2__devices" src="/illustrations/banner1.webp" alt="" />
      <span className="ap-authv2__card ap-authv2__card--a">
        <span className="ap-authv2__icon"><Huge name="Notification03" size={18} /></span>
        <span><strong>Nouvelle offre · 79 €</strong>Côté client</span>
      </span>
      <span className="ap-authv2__card ap-authv2__card--b">
        <span className="ap-authv2__icon ap-authv2__icon--navy"><Huge name="Wrench01" size={18} /></span>
        <span><strong>Nouvelle demande à 1,8 km</strong>Côté réparateur</span>
      </span>
    </aside>
  );
}
