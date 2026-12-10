'use client';

import Link from 'next/link';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  DEMANDE_DESCRIPTION_MIN,
  DEMANDE_TITLE_MIN,
  type CategoryDto,
  type CreateDemandeInput,
  type DemandeDto,
  type MeResponse,
  type PublicBrandDto,
  type PublicDeviceModelDto,
  type RepairerProfileDto,
  type SignPhotoResponse,
  demandeEditPolicy,
} from '@revime/shared';
import { api, errorMessage } from '../../../lib/client/api';
import { DEMO } from '../../../lib/client/config';
import { useSession } from '../../../lib/client/session';
import { modeBody, needsClientMode } from '../../../lib/client/mode';
import { useApi } from '../../../lib/client/use-api';
import { LoginForm } from '../../../components/app/LoginForm';
import { CATEGORY_HUGE, CategoryIcon, iconForLabel } from '../../../components/app/categories';
import { IconCamera, IconClose, IconPin, IconShieldCheck } from '../../../components/app/icons';
import { Loader } from '../../../components/app/ui';
import { Huge } from '../../../components/app/huge';
import './publier.css';
import { AddressInput } from '../../../components/app/AddressInput';
import { SuggestInput } from '../../../components/app/SuggestInput';

const STEPS = ['L’objet', 'La panne', 'Le mode et le lieu', 'Vérifier et publier'];

const MAX_PHOTOS = 10;
const PARTS = [
  { value: 'UNKNOWN', label: 'Je ne sais pas' },
  { value: 'ORIGINAL', label: 'Pièce d’origine' },
  { value: 'COMPATIBLE', label: 'Pièce compatible' },
  { value: 'CLIENT_SUPPLIED', label: 'Je fournis la pièce' },
] as const;
type Parts = (typeof PARTS)[number]['value'];
type Photo = { key: string; file: File; preview: string };

/**
 * The bucket only takes JPEG and PNG (signPhotoSchema), and phones hand out HEIC or 12 MP files:
 * every photo is redrawn as a JPEG of at most 1600 px, which also keeps uploads small.
 */
async function toJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('jpeg'))), 'image/jpeg', 0.85),
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="ap-fs">
      <legend>
        <span className="ap-fs__n">{n}</span> {title}
      </legend>
      {children}
    </fieldset>
  );
}

/**
 * Publishing is open to everyone: a visitor fills the whole form, and only « Publier » asks him to
 * sign in, in a sheet over the form so nothing he typed is lost. Photos stay on his device until
 * then, because the upload needs his account.
 */
function PublishForm() {
  const router = useRouter();
  const search = useSearchParams();
  const { status, me, refresh } = useSession();
  // `publish` can run from the login sheet's callback, after a newer render: read `me` fresh.
  const meRef = useRef(me);
  meRef.current = me;
  const categories = useApi<CategoryDto[]>('/categories');
  // `?reparateur=<userId>`: the app's « Demander un devis » to one réparateur (a private demande,
  // `POST /repairers/:id/quote-requests`), instead of a demande every réparateur of the area sees.
  const repairerId = search.get('reparateur');
  const target = useApi<RepairerProfileDto>(repairerId ? `/repairers/${repairerId}` : null);
  const [preferredTravel, setPreferredTravel] = useState<'WORKSHOP' | 'HOME' | null>(null);
  // `?modifier=<demandeId>`: the app's « Modifier la demande » (demande/[id]/modifier.tsx), the same
  // form prefilled, saved with `PATCH /demandes/:id`. Once an offer exists, the price terms are locked.
  const editId = search.get('modifier');
  const editing = useApi<DemandeDto>(editId ? `/demandes/${editId}` : null);
  const [kept, setKept] = useState<Array<{ path: string; url: string | null }>>([]);
  const seeded = useRef(false);
  const draftId = useMemo(() => crypto.randomUUID(), []);

  const [rootId, setRootId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [title, setTitle] = useState('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [description, setDescription] = useState('');
  const [parts, setParts] = useState<Parts>('UNKNOWN');
  const [mode, setMode] = useState<'OFFERS' | 'BUDGET'>('OFFERS');
  const [budget, setBudget] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [sending, setSending] = useState(false);
  const inFlight = useRef(false);
  const [askLogin, setAskLogin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [step, setStep] = useState(1);

  const all = categories.data ?? [];
  const roots = all.filter((c) => c.parentId === null);
  const selected = all.find((c) => c.id === categoryId);
  // The app's brand and model pickers: brands of the chosen object, then that brand's models.
  // Free text stays allowed (« Autre »), as in the app.
  const brands = useApi<PublicBrandDto[]>(categoryId ? `/brands?categoryId=${categoryId}` : null);
  const brandId = (brands.data ?? []).find((b) => b.name.toLowerCase() === brand.trim().toLowerCase())?.id ?? null;
  const models = useApi<PublicDeviceModelDto[]>(brandId ? `/models?brandId=${brandId}&categoryId=${categoryId}` : null);

  // `?categorie=<slug>` from a category tile preselects it, once per link: afterwards the person can
  // pick another family or object freely (before, clearing the choice re-applied the tile's one).
  const preselected = useRef<string | null>(null);
  useEffect(() => {
    const slug = search.get('categorie');
    if (!slug || preselected.current === slug) return;
    const hit = all.find((c) => c.slug === slug);
    if (!hit) return;
    // A new tile link replaces the choice; the same link never overrides what was picked since.
    const first = preselected.current === null;
    preselected.current = slug;
    if (first && categoryId && !editId) return;
    if (editId) return;
    setCategoryId(hit.parentId ? hit.id : '');
    setRootId(hit.parentId ?? hit.id);
  }, [all, search, categoryId, editId]);

  useEffect(() => {
    const d = editing.data;
    if (!d || seeded.current) return;
    seeded.current = true;
    setCategoryId(d.category.id);
    setBrand(d.brand ?? '');
    setModel(d.model ?? '');
    setTitle(d.title);
    setDescription(d.description);
    setParts(d.parts);
    setMode(d.mode);
    setBudget(d.budgetCents ? String(d.budgetCents / 100) : '');
    setPostalCode(d.postalCode);
    setCity(d.locationLabel);
    setKept(d.photos ?? []);
  }, [editing.data]);
  const policy = editing.data ? demandeEditPolicy(editing.data.status, editing.data.offerCount) : null;
  const locked = Boolean(policy?.contractLocked);

  const activeRoot = rootId ?? selected?.parentId ?? null;
  const children = all.filter((c) => c.parentId === activeRoot);

  const problems = {
    category: !categoryId ? 'Choisissez une catégorie.' : null,
    title: title.trim().length < DEMANDE_TITLE_MIN ? 'Donnez un titre à votre demande.' : null,
    description:
      description.trim().length < DEMANDE_DESCRIPTION_MIN
        ? `Décrivez la panne en ${DEMANDE_DESCRIPTION_MIN} caractères au moins.`
        : null,
    place: !/^\d{5}$/.test(postalCode) || city.trim().length < 2 ? 'Indiquez votre code postal et votre ville.' : null,
    budget: mode === 'BUDGET' && !(Number(budget) > 0) ? 'Indiquez votre budget.' : null,
  };
  const valid = Object.values(problems).every((p) => p === null);
  const show = (k: keyof typeof problems) => (tried ? problems[k] : null);
  /** Which problems each step owns, so « Continuer » only checks what the visitor has seen. */
  const STEP_KEYS: Record<number, (keyof typeof problems)[]> = { 1: ['category', 'title'], 2: ['description'], 3: ['place', 'budget'] };
  const stepOk = (n: number) => (STEP_KEYS[n] ?? []).every((k) => problems[k] === null);
  function next() {
    setTried(true);
    if (!stepOk(step)) return;
    setTried(false);
    setStep((n) => Math.min(4, n + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function back() {
    setTried(false);
    setStep((n) => Math.max(1, n - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function addPhotos(files: FileList | null) {
    if (!files) return;
    const next = Array.from(files)
      .slice(0, MAX_PHOTOS - photos.length - kept.length)
      .map((file) => ({ key: crypto.randomUUID(), file, preview: URL.createObjectURL(file) }));
    setPhotos((list) => [...list, ...next]);
  }

  async function publish() {
    if (inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    setError(null);
    try {
      const photoPaths: string[] = [];
      if (!DEMO) {
        for (const p of photos) {
          const jpeg = await toJpeg(p.file);
          const signed = await api.post<SignPhotoResponse>('/demandes/photos/sign', { draftId, contentType: 'image/jpeg' });
          const put = await fetch(signed.uploadUrl, { method: 'PUT', headers: { 'content-type': 'image/jpeg' }, body: jpeg });
          if (!put.ok) throw new Error('upload');
          photoPaths.push(signed.path);
        }
      }
      const input: CreateDemandeInput = {
        categoryId,
        brand: brand.trim() || undefined,
        model: model.trim() || undefined,
        title: title.trim(),
        description: description.trim(),
        parts,
        mode,
        budgetCents: mode === 'BUDGET' ? Math.round(Number(budget) * 100) : undefined,
        locationLabel: city.trim(),
        postalCode,
        photoPaths: [...kept.map((k) => k.path), ...photoPaths],
      };
      if (editId) {
        await api.patch<DemandeDto>(`/demandes/${editId}`, input);
        router.replace(`/mes-demandes/${editId}?modifiee=1`);
        return;
      }
      if (needsClientMode(meRef.current)) {
        // The API refuses a demande from an account in réparateur-only mode. Publishing is a
        // client action, so switch first, as the app's Paramètres would, and say so on the button.
        await api.patch<MeResponse>('/users/me/modes', modeBody('CLIENT'));
        await refresh();
      }
      const created = repairerId
        ? await api.post<DemandeDto>(`/repairers/${repairerId}/quote-requests`, { ...input, ...(preferredTravel ? { preferredTravel } : {}) })
        : await api.post<DemandeDto>('/demandes', input);
      router.replace(`/mes-demandes/${created.id}?publiee=1${repairerId ? '&devis=1' : ''}`);
    } catch (e) {
      setError(e instanceof Error && e.message === 'upload' ? 'Une photo n’a pas pu être envoyée. Retirez-la et réessayez.' : errorMessage(e));
      setSending(false);
      inFlight.current = false;
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 4) {
      next();
      return;
    }
    setTried(true);
    if (!valid) {
      const first = [1, 2, 3].find((n) => !stepOk(n));
      if (first) setStep(first);
      return;
    }
    if (status !== 'in') setAskLogin(true);
    else void publish();
  }

  if (categories.loading || (editId && editing.loading)) return <Loader />;
  if (status === 'out' && !editId) {
    const here = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/publier';
    return (
      <div className="pb-gatewrap">
        <div className="pb-gate">
          <div className="pb-gate__text">
            <h1>Bonjour !</h1>
            <p>Connectez-vous ou créez un compte pour publier votre demande.</p>
            <p className="pb-gate__small">
              <Huge name="Clock01" size={16} /> Ça prend une minute, et c’est gratuit.
            </p>
            <div className="pb-gate__btns">
              <Link href={`/connexion?suite=${encodeURIComponent(here)}`} className="pb-btn pb-btn--red">
                Me connecter
              </Link>
              <Link href={`/inscription?suite=${encodeURIComponent(here)}`} className="pb-btn pb-btn--line">
                Créer un compte
              </Link>
            </div>
          </div>
          <div className="pb-gate__art" aria-hidden="true">
            <span />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/app-hero.webp" alt="" />
          </div>
        </div>
        <p className="pb-help">
          Une question ? <a href="mailto:support@revime.fr">support@revime.fr</a>
        </p>
      </div>
    );
  }

  if (editId && policy && !policy.canEdit) {
    return (
      <div className="ap-page ap-narrow">
        <h1>Modifier la demande</h1>
        <p className="ap-muted">Cette demande ne peut plus être modifiée : elle n’est plus ouverte aux offres.</p>
        <Link className="ap-btn ap-btn--secondary" href={`/mes-demandes/${editId}`}>
          Retour à la demande
        </Link>
      </div>
    );
  }

  return (
    <div className="ap-page ap-pubpage">
      <div className="ap-publish__head">
        {editId ? (
          <>
            <h1>Modifier la demande</h1>
            <p>
              {locked
                ? 'Des réparateurs vous ont déjà fait une offre : la catégorie, le lieu et le prix ne peuvent plus changer. Le reste se modifie librement.'
                : 'Corrigez ce que vous voulez, puis enregistrez. Les réparateurs voient la version à jour.'}
            </p>
          </>
        ) : repairerId ? (
          <>
            <h1>Demander un devis{target.data ? ` à ${target.data.displayName}` : ''}</h1>
            <p>3 questions, environ 2 minutes. Seul ce réparateur voit votre demande et vous répond avec son prix. Gratuit et sans engagement.</p>
            <div className="ap-chips" role="radiogroup" aria-label="Où préférez-vous la réparation">
              <button type="button" aria-pressed={preferredTravel === null} onClick={() => setPreferredTravel(null)}>Peu importe</button>
              <button type="button" aria-pressed={preferredTravel === 'WORKSHOP'} onClick={() => setPreferredTravel('WORKSHOP')}>En atelier</button>
              <button type="button" aria-pressed={preferredTravel === 'HOME'} onClick={() => setPreferredTravel('HOME')}>À domicile</button>
            </div>
          </>
        ) : (
          <>
            <h1>Décrivez ce qu’il faut réparer</h1>
            <p>Environ 2 minutes. Gratuit et sans engagement : les réparateurs de votre zone vous envoient leurs offres.</p>
          </>
        )}
      </div>

      <ol className="pb-stepper" aria-label="Étapes">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const state = n < step ? 'done' : n === step ? 'on' : 'todo';
          return (
            <li key={label} className={`pb-step pb-step--${state}`} aria-current={n === step ? 'step' : undefined}>
              <button type="button" disabled={n > step} onClick={() => n < step && setStep(n)}>
                <span className="pb-step__dot">{n < step ? <Huge name="Tick02" size={16} /> : n}</span>
                <span className="pb-step__label">{label}</span>
              </button>
              {n < STEPS.length && <span className="pb-step__bar" />}
            </li>
          );
        })}
      </ol>
      <p className="pb-stepmobile">
        <strong>
          Étape {step} sur 4 · {STEPS[step - 1]}
        </strong>
        <span className="pb-stepmobile__bar">
          <span style={{ width: `${step * 25}%` }} />
        </span>
      </p>

      <form className="ap-publish__grid" onSubmit={submit} noValidate>
        <div className="ap-stack pb-main">
          {step === 1 && (
          <Section n={1} title="Qu’est-ce qui est en panne ?">
            <div className="ap-chips ap-chips--wrap" role="radiogroup" aria-label="Famille d’objets">
              {roots.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  className="ap-chip"
                  aria-pressed={r.id === activeRoot}
                  disabled={locked}
                  onClick={() => {
                    setRootId(r.id);
                    if (selected?.parentId !== r.id) setCategoryId('');
                  }}
                >
                  {r.labelFr}
                </button>
              ))}
            </div>
            {activeRoot && (
              <div className="ap-options" role="radiogroup" aria-label="Catégorie">
                {children.map((c) => (
                  <label key={c.id} className="ap-option" data-on={c.id === categoryId || undefined}>
                    <input type="radio" name="categorie" checked={c.id === categoryId} disabled={locked} onChange={() => setCategoryId(c.id)} />
                    {CATEGORY_HUGE[c.slug] ? <Huge name={CATEGORY_HUGE[c.slug]!} size={20} /> : <CategoryIcon path={iconForLabel(c.labelFr)} size={20} />}
                    {c.labelFr}
                  </label>
                ))}
              </div>
            )}
            {show('category') && <p className="ap-error">{show('category')}</p>}
            <div className="ap-row2">
              <label className="ap-field">
                <span>
                  Marque <em>facultatif</em>
                </span>
                <SuggestInput
                  value={brand}
                  options={(brands.data ?? []).map((b) => b.name)}
                  onChange={(v) => {
                    setBrand(v);
                    setModel('');
                  }}
                  placeholder="ex. Sony"
                  maxLength={60}
                />
              </label>
              <label className="ap-field">
                <span>
                  Modèle <em>facultatif</em>
                </span>
                <SuggestInput value={model} options={(models.data ?? []).map((m) => m.name)} onChange={setModel} placeholder="ex. DualSense (PS5)" maxLength={60} />
              </label>
            </div>
            <label className="ap-field">
              <span>
                Titre de la demande <em>l’objet et le problème, en quelques mots</em>
              </span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ex. Manette PS5 : le joystick gauche dérive"
                maxLength={120}
                aria-invalid={Boolean(show('title'))}
              />
            </label>
            {show('title') && <p className="ap-error">{show('title')}</p>}
            <div className="ap-field">
              <span>
                Photos <em>facultatif, {MAX_PHOTOS} au maximum</em>
              </span>
              <div className="ap-photos">
                {kept.map((k) => (
                  <span key={k.path} className="ap-photo">
                    {k.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={k.url} alt="" />
                    ) : (
                      <IconCamera size={22} />
                    )}
                    <button type="button" aria-label="Retirer la photo" onClick={() => setKept((list) => list.filter((x) => x.path !== k.path))}>
                      <IconClose size={14} />
                    </button>
                  </span>
                ))}
                {photos.map((p) => (
                  <span key={p.key} className="ap-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.preview} alt="" />
                    <button
                      type="button"
                      aria-label="Retirer la photo"
                      onClick={() => setPhotos((list) => list.filter((x) => x.key !== p.key))}
                    >
                      <IconClose size={14} />
                    </button>
                  </span>
                ))}
                {photos.length + kept.length < MAX_PHOTOS && (
                  <label className="ap-photo ap-photo--add">
                    <IconCamera size={22} />
                    <span>Ajouter</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        addPhotos(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}
              </div>
              <p className="ap-hint">Une vue d’ensemble et un gros plan sur la panne aident à recevoir des prix justes.</p>
            </div>
          </Section>
          )}

          {step === 2 && (
          <Section n={2} title="Décrivez la panne">
            <label className="ap-field">
              <span>Ce qui s’est passé</span>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Quand la panne est apparue, ce que vous avez déjà essayé."
                maxLength={2000}
                aria-invalid={Boolean(show('description'))}
              />
            </label>
            {show('description') && <p className="ap-error">{show('description')}</p>}
            <p className="pb-tip">
              <Huge name="Idea01" size={22} />
              <span>
                <strong>Le conseil des réparateurs</strong>
                Mentionnez un bruit, un message d’erreur ou une chute. Ça leur évite de deviner.
              </span>
            </p>
            <div className="ap-field">
              <span>
                Pièces et matériel <em>vous ne savez pas ? Le réparateur vous conseillera</em>
              </span>
              <div className="ap-chips ap-chips--wrap" role="radiogroup" aria-label="Pièces">
                {PARTS.map((p) => (
                  <button type="button" key={p.value} className="ap-chip" aria-pressed={p.value === parts} onClick={() => setParts(p.value)}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </Section>
          )}

          {step === 3 && (
          <Section n={3} title="Comment souhaitez-vous procéder ?">
            <div className="ap-row2">
              <label className="ap-field">
                <span>Code postal</span>
                <input
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={5}
                  value={postalCode}
                  disabled={locked}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '');
                    setPostalCode(v);
                    // Fill the city from the official commune list (geo.api.gouv.fr) when it is empty.
                    if (v.length === 5 && !city.trim()) {
                      fetch(`https://geo.api.gouv.fr/communes?codePostal=${v}&fields=nom&limit=1`)
                        .then((r) => (r.ok ? r.json() : []))
                        .then((l: { nom: string }[]) => { if (l[0]?.nom) setCity((c) => c.trim() ? c : l[0].nom); })
                        .catch(() => {});
                    }
                  }}
                  placeholder="ex. 69003"
                />
              </label>
              <label className="ap-field">
                <span>Ville</span>
                <AddressInput kind="municipality" value={city} disabled={locked} onChange={setCity} onPick={(s) => { setCity(s.city); setPostalCode(s.postcode); }} placeholder="ex. Lyon" maxLength={120} />
              </label>
            </div>
            {show('place') && <p className="ap-error">{show('place')}</p>}
            <div className="ap-options ap-options--2" role="radiogroup" aria-label="Prix">
              <label className="ap-option ap-option--big" data-on={mode === 'OFFERS' || undefined}>
                <input type="radio" name="mode" checked={mode === 'OFFERS'} disabled={locked} onChange={() => setMode('OFFERS')} />
                <strong>Recevoir des offres</strong>
                <span>Les réparateurs proposent un prix, un délai et une garantie. Vous comparez.</span>
              </label>
              <label className="ap-option ap-option--big" data-on={mode === 'BUDGET' || undefined}>
                <input type="radio" name="mode" checked={mode === 'BUDGET'} disabled={locked} onChange={() => setMode('BUDGET')} />
                <strong>Fixer mon budget</strong>
                <span>Vous annoncez le montant que vous souhaitez consacrer à la réparation.</span>
              </label>
            </div>
            {mode === 'BUDGET' && (
              <label className="ap-field ap-field--short">
                <span>Votre budget (€)</span>
                <input inputMode="decimal" value={budget} disabled={locked} onChange={(e) => setBudget(e.target.value.replace(',', '.'))} placeholder="ex. 80" />
              </label>
            )}
            {show('budget') && <p className="ap-error">{show('budget')}</p>}
          </Section>
          )}

          {step === 4 && (
            <Section n={4} title="Vérifiez votre demande">
              <p className="ap-muted">{repairerId ? 'Tout est bon ? Envoyez, le réparateur est prévenu tout de suite.' : 'Tout est bon ? Publiez, les réparateurs de votre zone sont prévenus tout de suite.'}</p>
              {[
                { n: 1, t: 'L’objet', rows: [['Catégorie', selected?.labelFr ?? '—'], ['Objet', [brand, model].filter(Boolean).join(' ') || '—'], ['Titre', title.trim() || '—'], ['Photos', `${photos.length + kept.length} photo(s)`]] },
                { n: 2, t: 'La panne', rows: [['Problème', description.trim() || '—'], ['Pièces', PARTS.find((x) => x.value === parts)?.label ?? '']] },
                { n: 3, t: 'Le mode et le lieu', rows: [['Mode', mode === 'BUDGET' ? `Budget fixé · ${budget.replace('.', ',')} €` : 'Recevoir des offres'], ['Lieu', `${city.trim()} · ${postalCode}`]] },
              ].map((sec) => (
                <div key={sec.t} className="pb-recap">
                  <div className="pb-recap__head">
                    <strong>{sec.t}</strong>
                    <button type="button" onClick={() => setStep(sec.n)}>
                      <Huge name="Edit02" size={16} /> Modifier
                    </button>
                  </div>
                  {sec.rows.map(([k, v]) => (
                    <div key={k} className="pb-recap__row">
                      <span>{k}</span>
                      <span>{v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </Section>
          )}

          <div className="pb-nav">
            {step > 1 ? (
              <button type="button" className="pb-back" onClick={back}>
                <Huge name="ArrowLeft01" size={18} /> Retour
              </button>
            ) : (
              <span />
            )}
            <button className="pb-btn pb-btn--red" disabled={sending}>
              {step < 4
                ? 'Continuer'
                : sending
                  ? 'Envoi…'
                  : editId
                    ? 'Enregistrer les modifications'
                    : repairerId
                      ? 'Envoyer ma demande de devis'
                      : 'Publier ma demande'}
              {step < 4 && <Huge name="ArrowRight01" size={18} />}
            </button>
          </div>
          {step === 4 && error && (
            <p className="ap-error" role="alert">
              {error}
              {repairerId && /ne peut pas encore|n.est pas disponible/i.test(error) && (
                <>
                  {' '}
                  <button
                    type="button"
                    className="ap-link"
                    onClick={() => {
                      setError(null);
                      router.replace('/publier');
                    }}
                  >
                    Publier plutôt pour tous les réparateurs de ma zone
                  </button>
                </>
              )}
            </p>
          )}
          {step === 4 && (
            <p className="ap-hint pb-cgu">
              En publiant, vous acceptez les <Link href="/cgu">conditions d’utilisation</Link>.
            </p>
          )}
        </div>

        <aside className="ap-publish__aside">
          <p className="ap-publish__label">{repairerId ? 'Ce que verra le réparateur' : 'Ce que verront les réparateurs'}</p>
          <div className="ap-preview">
            <span className="ap-tile__media">
              {kept[0]?.url || photos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={kept[0]?.url ?? photos[0]?.preview} alt="" />
              ) : (
                <span className="ap-tile__icon">
                  {selected && CATEGORY_HUGE[selected.slug] ? (
                    <Huge name={CATEGORY_HUGE[selected.slug]!} size={30} />
                  ) : (
                    <CategoryIcon path={iconForLabel(selected?.labelFr ?? '')} size={30} />
                  )}
                </span>
              )}
            </span>
            <span className="ap-tile__body">
              <span className="ap-tile__cat">{selected?.labelFr ?? 'Catégorie'}</span>
              <span className="ap-tile__title">{title.trim() || 'Votre titre'}</span>
              <span className="ap-tile__meta">
                <IconPin size={14} /> {city.trim() || 'Votre ville'}
              </span>
              {description.trim() && <span className="ap-preview__desc">{description.trim()}</span>}
            </span>
          </div>
          <p className="ap-hint">
            <IconShieldCheck size={14} /> Votre nom et votre adresse restent cachés jusqu’à ce que vous choisissiez une offre.
          </p>
          <ul className="pb-reassure">
            <li><span><Huge name="Coins01" size={18} /></span><span><strong>Gratuit et sans engagement</strong>{repairerId ? 'Demander un devis ne coûte rien.' : 'Publier et recevoir des offres ne coûte rien.'}</span></li>
            <li><span><Huge name="CheckmarkBadge01" size={18} /></span><span><strong>Vous choisissez</strong>{repairerId ? 'Vous acceptez son prix ou non, sans engagement.' : 'Comparez prix, délai, garantie et avis.'}</span></li>
            <li><span><Huge name="SecurityCheck" size={18} /></span><span><strong>Paiement protégé</strong>Le réparateur est payé après votre validation.</span></li>
          </ul>
          {needsClientMode(me) && (
            <p className="ap-hint ap-center-text">
              Vous êtes en mode réparateur : en publiant, votre compte passe en mode client, ici et dans l’appli.
            </p>
          )}
        </aside>
      </form>

      {askLogin && (
        <div className="ap-sheet" role="dialog" aria-modal="true" aria-labelledby="login-title" onClick={() => setAskLogin(false)}>
          <div className="ap-sheet__panel" onClick={(e) => e.stopPropagation()}>
            <button className="ap-sheet__close" aria-label="Fermer" onClick={() => setAskLogin(false)}>
              <IconClose size={18} />
            </button>
            <h2 id="login-title">Connectez-vous pour publier</h2>
            <p className="ap-muted">Votre demande est prête : elle part dès que vous êtes connecté.</p>
            <LoginForm
              onDone={() => {
                setAskLogin(false);
                void publish();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function PublierPage() {
  return (
    <Suspense fallback={<Loader />}>
      <PublishForm />
    </Suspense>
  );
}
