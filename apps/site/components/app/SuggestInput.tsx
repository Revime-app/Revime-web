'use client';

import { useId, useMemo, useState } from 'react';

/**
 * A text field with suggestions from a list (brands, models), like the app's pickers: the person
 * can pick one or type something else (« Autre »). Matching ignores case and accents.
 */
type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  /** Called with the option picked from the list (not for free text). */
  onPick?: (v: string) => void;
};

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function SuggestInput({ value, options, onChange, onPick, ...rest }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const items = useMemo(() => {
    const q = norm(value.trim());
    const hits = q ? options.filter((o) => norm(o).includes(q)) : options;
    // Starts-with first, then the rest in the catalogue's order.
    return [...hits.filter((o) => norm(o).startsWith(q)), ...hits.filter((o) => !norm(o).startsWith(q))].slice(0, 60);
  }, [value, options]);
  const exact = items.length === 1 && norm(items[0]) === norm(value.trim());
  const shown = open && items.length > 0 && !exact;

  function pick(o: string) {
    onChange(o);
    onPick?.(o);
    setOpen(false);
  }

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
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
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
          {items.map((o, i) => (
            <li key={o} role="option" aria-selected={i === active} className={i === active ? 'is-active' : undefined} onMouseDown={(e) => { e.preventDefault(); pick(o); }}>
              <strong>{o}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
