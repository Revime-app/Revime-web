'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Ic } from '../../../components/v3/ui';

type Qa = { q: string; a: string; link?: { href: string; label: string } };
type Topic = { id: string; title: string; icon: string; items: Qa[] };
type Audience = { id: 'client' | 'reparateur' | 'compte'; label: string; icon: string; topics: Topic[] };

/**
 * The help center. Every answer follows what the app and the server actually do (same rules,
 * same words); nothing here quotes the Protection REVIME price, which is shown on the payment page.
 */
const AUDIENCES: Audience[] = [
  {
    id: 'client',
    label: 'Je fais réparer',
    icon: 'User',
    topics: [
      {
        id: 'demande',
        title: 'Ma demande',
        icon: 'Edit02',
        items: [
          { q: 'Combien coûte une demande ?', a: 'Rien. Publier une demande et recevoir des offres est gratuit et sans engagement. Vous ne payez que si vous choisissez une offre.' },
          { q: 'Comment bien décrire ma panne ?', a: 'Choisissez l’objet, ajoutez une vue d’ensemble et un gros plan de la panne (jusqu’à 10 photos), et dites ce qui s’est passé : un bruit, un message d’erreur, une chute. Plus c’est précis, plus les prix sont justes.', link: { href: '/publier', label: 'Publier une demande' } },
          { q: 'Qui voit ma demande ?', a: 'Les réparateurs de votre zone qui réparent ce type d’objet. Ils voient l’objet, la panne, les photos et votre ville, jamais votre nom ni votre adresse.' },
          { q: 'Quand vais-je recevoir des offres ?', a: 'Les réparateurs proches sont prévenus dès la publication. Les premières offres arrivent en général en quelques heures. Vous êtes prévenu à chacune, sur le site et dans l’appli.' },
          { q: 'Puis-je modifier ou supprimer ma demande ?', a: 'Oui, tant qu’aucune offre n’est payée : ouvrez-la depuis « Mes offres reçues », puis « Modifier la demande » ou « Supprimer la demande ».', link: { href: '/offres-recues', label: 'Mes offres reçues' } },
          { q: 'Je veux un devis d’un réparateur précis', a: 'Ouvrez sa fiche et cliquez sur « Demander un devis ». Lui seul voit votre demande et vous répond avec son prix.', link: { href: '/reparateurs', label: 'Trouver un réparateur' } },
        ],
      },
      {
        id: 'offres',
        title: 'Choisir une offre',
        icon: 'CheckmarkBadge01',
        items: [
          { q: 'Comment comparer les offres ?', a: 'Chaque offre indique le prix, le délai, les pièces, le lieu de réparation, la garantie quand il y en a une, et la note du réparateur avec ses avis. Les avis viennent uniquement de clients qui ont payé une réparation sur REVIME.' },
          { q: 'Combien de temps une offre reste-t-elle valable ?', a: '7 jours. Une fois l’offre choisie, vous avez 2 heures pour payer, sinon elle redevient disponible.' },
          { q: 'Que veut dire « Réparateur vérifié » ?', a: 'REVIME a vérifié son identité. Un professionnel affiche en plus que son entreprise a été vérifiée (SIREN ou SIRET).' },
          { q: 'Particulier ou professionnel, quelle différence ?', a: 'Un réparateur particulier répare à titre occasionnel : il ne propose pas de garantie et le droit de rétractation ne s’applique pas. Votre paiement reste protégé par REVIME dans les deux cas. C’est indiqué sur l’offre et avant de payer.' },
        ],
      },
      {
        id: 'paiement',
        title: 'Paiement et protection',
        icon: 'SecurityCheck',
        items: [
          { q: 'Comment se passe le paiement ?', a: 'Par carte bancaire, sur une page sécurisée de Stripe, notre prestataire de paiement. REVIME ne voit jamais votre numéro de carte. Le détail du montant est affiché avant de payer.' },
          { q: 'Mon argent va-t-il directement au réparateur ?', a: 'Non. Il est bloqué par REVIME pendant toute la réparation. Le réparateur n’est payé qu’après votre validation.' },
          { q: 'Que couvre la Protection REVIME ?', a: 'Le paiement bloqué jusqu’à votre validation, l’étude de votre dossier par REVIME en cas de problème, et le remboursement quand le litige vous donne raison.', link: { href: '/protection-revime', label: 'En savoir plus sur la Protection REVIME' } },
          { q: 'Mon paiement a été refusé', a: 'Vérifiez le plafond de votre carte et la validation par votre banque (3D Secure), puis réessayez depuis l’offre choisie. Rien n’est débité quand le paiement échoue.' },
        ],
      },
      {
        id: 'suivi',
        title: 'Réparation et livraison',
        icon: 'Wrench01',
        items: [
          { q: 'Comment l’objet est-il réparé ?', a: 'Selon l’offre : vous le déposez à l’atelier, le réparateur vient chez vous, ou vous l’envoyez par colis (point relais ou domicile, avec assurance en option). Vous choisissez au moment de payer.' },
          { q: 'Comment suivre ma réparation ?', a: 'Dans « Mes réparations » : chaque étape s’affiche avec sa date, et vous pouvez écrire au réparateur à tout moment dans la messagerie.', link: { href: '/mes-demandes', label: 'Mes réparations' } },
          { q: 'Quand dois-je valider la réparation ?', a: 'Quand vous avez récupéré l’objet et que tout fonctionne. Votre validation libère le paiement du réparateur. Sans action de votre part, les fonds lui sont versés à la date indiquée sur la commande.' },
          { q: 'Comment laisser un avis ?', a: 'Après la validation, depuis la commande, dans les 30 jours. Votre avis est publié sur la fiche du réparateur avec sa date.' },
        ],
      },
      {
        id: 'probleme',
        title: 'Un problème',
        icon: 'Alert02',
        items: [
          { q: 'La réparation ne va pas, que faire ?', a: 'Ne validez pas. Écrivez d’abord au réparateur, puis, si besoin, ouvrez un litige avec « Signaler un problème » depuis la commande. L’argent reste bloqué pendant que REVIME étudie les échanges et les photos.' },
          { q: 'Puis-je annuler une commande payée ?', a: 'Oui, avec « Demander l’annulation » depuis la commande, tant que la réparation n’est pas terminée. REVIME examine la demande et vous répond.' },
          { q: 'Je ne suis pas d’accord avec la décision', a: 'Écrivez-nous d’abord. Si le désaccord persiste après un mois, vous pouvez saisir gratuitement le médiateur de la consommation (CM2C).', link: { href: '/mentions-legales', label: 'Coordonnées du médiateur' } },
        ],
      },
    ],
  },
  {
    id: 'reparateur',
    label: 'Je répare',
    icon: 'Wrench01',
    topics: [
      {
        id: 'commencer',
        title: 'Commencer',
        icon: 'UserAdd01',
        items: [
          { q: 'Qui peut devenir réparateur ?', a: 'Un professionnel (avec un SIREN ou SIRET) ou un particulier qui répare à titre occasionnel. Vous choisissez votre statut en activant le mode réparateur, sur le même compte que le mode client.', link: { href: '/devenir-reparateur', label: 'Devenir réparateur' } },
          { q: 'Quelles vérifications faut-il faire ?', a: 'Votre identité, une seule fois, en 2 minutes. Pour un professionnel, il faut aussi faire vérifier l’entreprise (extrait Kbis, avis de situation SIRENE ou attestation URSSAF de moins de 3 mois) avant la première offre.', link: { href: '/statut-verification', label: 'Ma configuration' } },
          { q: 'Quelles sont les limites pour un particulier ?', a: '10 missions ou 1 500 € encaissés sur 12 mois glissants. Au-delà, il faut passer professionnel. Un particulier ne propose pas de garantie.' },
          { q: 'Comment recevoir plus de demandes ?', a: 'Complétez votre profil public : photo, description, catégories, zone d’intervention et horaires. Un profil complet inspire confiance et vous fait voir les demandes qui vous correspondent.', link: { href: '/profil-pro', label: 'Mon profil public' } },
        ],
      },
      {
        id: 'offres-rep',
        title: 'Offres et devis',
        icon: 'Invoice01',
        items: [
          { q: 'Comment faire une offre ?', a: 'Dans « Demandes », ouvrez une demande et indiquez votre prix (pièces et main-d’œuvre comprises), le délai, les pièces et le lieu de réparation. Le client compare les offres et vous êtes prévenu quand il paie.', link: { href: '/demandes', label: 'Voir les demandes' } },
          { q: 'Puis-je retirer une offre ?', a: 'Oui, depuis « Mes propositions », tant que le client ne l’a pas payée.', link: { href: '/mes-propositions', label: 'Mes propositions' } },
          { q: 'Qu’est-ce qu’une demande de devis ?', a: 'Un client vous a choisi depuis votre fiche. Vous seul voyez sa demande : répondez-lui avec votre prix dans « Mes propositions », onglet « Devis demandés ».' },
        ],
      },
      {
        id: 'paye',
        title: 'Être payé',
        icon: 'Wallet01',
        items: [
          { q: 'Quand suis-je payé ?', a: 'Quand le client valide la réparation. Le client paie avant que vous commenciez : l’argent est bloqué par REVIME, puis versé sur votre compte bancaire.' },
          { q: 'Que faut-il configurer pour être payé ?', a: 'Vos virements (identité et IBAN auprès de Stripe, environ 5 minutes) et, pour un particulier, vos informations fiscales. Tant que ce n’est pas fait, votre argent vous attend : il est versé dès que la configuration est terminée.', link: { href: '/statut-verification', label: 'Terminer ma configuration' } },
          { q: 'Pourquoi des informations fiscales ?', a: 'La loi impose aux plateformes de transmettre chaque année aux impôts les revenus de leurs vendeurs (obligation DAC7). REVIME vous envoie aussi un récapitulatif annuel.', link: { href: '/fiscalite', label: 'Mes informations fiscales' } },
          { q: 'Un client ouvre un litige, que se passe-t-il ?', a: 'Le versement est suspendu. REVIME étudie les échanges et les photos des deux côtés, vous pouvez répondre et ajouter des documents, puis REVIME décide.' },
        ],
      },
    ],
  },
  {
    id: 'compte',
    label: 'Mon compte',
    icon: 'UserCheck01',
    topics: [
      {
        id: 'acces',
        title: 'Connexion et sécurité',
        icon: 'LockPassword',
        items: [
          { q: 'J’ai oublié mon mot de passe', a: 'Sur la page de connexion, cliquez sur « Mot de passe oublié » : vous recevez un lien par e-mail pour en choisir un nouveau.', link: { href: '/connexion', label: 'Se connecter' } },
          { q: 'Mon compte est bloqué', a: 'Après plusieurs mots de passe erronés, la connexion est bloquée quelques minutes pour vous protéger, et vous recevez un e-mail. Attendez la fin du blocage ou changez votre mot de passe avec le lien reçu.' },
          { q: 'Le site et l’appli, c’est le même compte ?', a: 'Oui. Vos demandes, offres, messages et réparations sont les mêmes partout, et ce que vous faites d’un côté apparaît de l’autre.' },
        ],
      },
      {
        id: 'reglages',
        title: 'Réglages',
        icon: 'Settings01',
        items: [
          { q: 'Comment passer du mode client au mode réparateur ?', a: 'Depuis le menu de votre avatar ou votre profil : « Passer en mode réparateur » (ou client). C’est le même compte, vous gardez tout.' },
          { q: 'Comment gérer mes notifications ?', a: 'Dans Paramètres, puis Notifications : offres, messages, commandes et offres commerciales, pour le site, l’appli et les e-mails.', link: { href: '/parametres/notifications', label: 'Mes notifications' } },
          { q: 'Comment supprimer mon compte ?', a: 'Dans Paramètres, puis « Supprimer mon compte », ou par e-mail à support@revime.fr. Certaines données sont gardées le temps imposé par la loi, comme les factures.', link: { href: '/parametres/supprimer', label: 'Supprimer mon compte' } },
        ],
      },
    ],
  },
];

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function HelpCenter() {
  const [aud, setAud] = useState<Audience['id']>('client');
  const [query, setQuery] = useState('');
  const q = norm(query.trim());

  const results = useMemo(() => {
    if (!q) return null;
    const words = q.split(/\s+/);
    return AUDIENCES.flatMap((a) =>
      a.topics.flatMap((t) => t.items.filter((i) => words.every((w) => norm(`${i.q} ${i.a}`).includes(w))).map((i) => ({ ...i, where: `${a.label} · ${t.title}` }))),
    );
  }, [q]);

  const current = AUDIENCES.find((a) => a.id === aud)!;

  return (
    <>
      <section className="help-hero">
        <div className="in">
          <h1 className="rise">Comment pouvons-nous vous aider ?</h1>
          <label className="help-search rise d1">
            <Ic n="Search01" s={22} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Paiement, litige, offre, mot de passe…"
              aria-label="Rechercher dans l’aide"
            />
          </label>
          {!results && (
            <div className="seg2 rise d2" role="tablist" aria-label="Je suis">
              {AUDIENCES.map((a) => (
                <button key={a.id} type="button" role="tab" aria-selected={a.id === aud} className={a.id === aud ? 'on' : undefined} onClick={() => setAud(a.id)}>
                  <Ic n={a.icon} s={18} />
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {results ? (
        <section className="in sec help-body">
          <h2 className="help-h">
            {results.length === 0 ? 'Aucune réponse trouvée' : `${results.length} réponse${results.length > 1 ? 's' : ''}`}
          </h2>
          {results.length === 0 ? (
            <p className="grey">Essayez avec un autre mot, ou écrivez-nous : nous répondons à chaque message.</p>
          ) : (
            <div className="help-list">
              {results.map((i) => <QaItem key={i.where + i.q} qa={i} where={i.where} />)}
            </div>
          )}
        </section>
      ) : (
        <section className="in sec help-body">
          <nav className="help-topics" aria-label="Thèmes">
            {current.topics.map((t) => (
              <a key={t.id} href={`#${t.id}`} className="help-topic">
                <span className="sq"><Ic n={t.icon} s={22} /></span>
                <strong>{t.title}</strong>
                <span className="grey">{t.items.length} question{t.items.length > 1 ? 's' : ''}</span>
              </a>
            ))}
          </nav>
          {current.topics.map((t) => (
            <div key={t.id} id={t.id} className="help-group">
              <h2 className="help-h">{t.title}</h2>
              <div className="help-list">
                {t.items.map((i) => <QaItem key={i.q} qa={i} />)}
              </div>
            </div>
          ))}
        </section>
      )}
    </>
  );
}

function QaItem({ qa, where }: { qa: Qa; where?: string }) {
  return (
    <details className="faq">
      <summary>
        <span>
          {where && <small className="help-where">{where}</small>}
          {qa.q}
        </span>
      </summary>
      <p>{qa.a}</p>
      {qa.link && (
        <Link href={qa.link.href} className="help-link">
          {qa.link.label}
          <Ic n="ArrowRight01" s={16} />
        </Link>
      )}
    </details>
  );
}
