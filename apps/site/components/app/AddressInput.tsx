'use client';

import { useEffect, useId, useRef, useState } from 'react';

/**
 * The app's AddressInput (apps/mobile/src/components/AddressInput.tsx): suggestions from the
 * Base Adresse Nationale (api-adresse.data.gouv.fr) from the 3rd character, 300 ms after the last
 * key. `type="municipality"` suggests towns only (a demande's city, a réparateur's zone), the default
 * suggests street addresses. Keyboard: ↑ ↓ to move, Entrée to pick, Échap to close.
 */
export type AddressSuggestion = {
  /** Full line, e.g. « 12 Rue de la Paix 75002 Paris ». */
  label: string;
  /** Street part only (« 12 Rue de la Paix »), or the town for a municipality. */
  name: string;
  postcode: string;
  city: string;
};

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'onSelect' | 'type'> & {
  value: string;
  onChange: (v: string) => void;
  onPick: (s: AddressSuggestion) => void;
  kind?: 'address' | 'municipality';
};

type Feature = { properties: { label: string; name: string; postcode: string; city: string } };

export function AddressInput({ value, onChange, onPick, kind = 'address', ...rest }: Props) {
  const [items, setItems] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const picked = useRef<string | null>(null);
  const listId = useId();

  useEffect(() => {
    const q = value.trim();
    if (!open || q.length < 3 || picked.current === value) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      const type = kind === 'municipality' ? '&type=municipality' : '';
      fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(q)}&autocomplete=1&limit=6${type}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : { features: [] }))
        .then((d: { features?: Feature[] }) => {
          setItems((d.features ?? []).map((f) => ({ label: f.properties.label, name: f.properties.name, postcode: f.properties.postcode, city: f.properties.city })));
          setActive(-1);
        })
        .catch(() => {});
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [value, open, kind]);

  function pick(s: AddressSuggestion) {
    onPick(s);
    picked.current = kind === 'municipality' ? s.city : s.name;
    setItems([]);
    setOpen(false);
  }

  const shown = open && items.length > 0;
  return (
    <div className="ap-addr-ac">
      <input
        {...rest}
        value={value}
        role="combobox"
        aria-expanded={shown}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        onChange={(e) => {
          picked.current = null;
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!shown) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % items.length); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a <= 0 ? items.length - 1 : a - 1)); }
          else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(items[active]); }
          else if (e.key === 'Escape') setOpen(false);
        }}
      />
      {shown && (
        <ul id={listId} role="listbox" className="ap-addr-ac__list">
          {items.map((s, i) => (
            <li
              key={s.label + i}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : undefined}
              onMouseDown={(e) => { e.preventDefault(); pick(s); }}
            >
              <strong>{kind === 'municipality' ? s.city : s.name}</strong>
              <span>{s.postcode} {s.city}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
