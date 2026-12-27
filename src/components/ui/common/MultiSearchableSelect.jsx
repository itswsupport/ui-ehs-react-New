"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";

const LIST_MAX_PX = 240;

// The multi-choice twin of SearchableSelect, same look. `value` is an array of option
// values; picking an option toggles it and the list stays open so several can be ticked.
// "Select all" ticks every option matching the current search.
export default function MultiSearchableSelect({
  value = [],
  onChange,
  options = [],
  placeholder = "Select",
  disabled = false,
  className = "",
  expandInFlow = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const chosen = useMemo(() => new Set(value.map(String)), [value]);
  const selected = options.filter((o) => chosen.has(String(o.value)));
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => String(o.label).toLowerCase().includes(q)) : options;
  }, [options, query]);

  const toggle = (opt) =>
    onChange(
      chosen.has(String(opt.value))
        ? value.filter((v) => String(v) !== String(opt.value))
        : [...value, opt.value]
    );

  const allFilteredChosen = filtered.length > 0 && filtered.every((o) => chosen.has(String(o.value)));
  const toggleAll = () => {
    const ids = new Set(filtered.map((o) => String(o.value)));
    onChange(
      allFilteredChosen
        ? value.filter((v) => !ids.has(String(v)))
        : [...value, ...filtered.filter((o) => !chosen.has(String(o.value))).map((o) => o.value)]
    );
  };

  const openMenu = () => {
    if (disabled) return;
    setOpen(true);
    inputRef.current?.focus();
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div
        onClick={openMenu}
        className={`flex w-full flex-wrap items-center gap-1 rounded border border-gray-300 px-2 py-1.5 text-sm focus-within:border-[#3482AE] focus-within:ring-1 focus-within:ring-[#3482AE] ${
          disabled ? "cursor-not-allowed bg-gray-100" : "cursor-text"
        }`}
      >
        {selected.map((o, i) => (
          <span
            key={`${o.value}-${i}`}
            className="flex items-center gap-1 rounded bg-[#eaf4fb] px-2 py-0.5 text-[12px] text-[#3482AE]"
          >
            {o.chip ?? o.label}
            {!disabled ? (
              <button
                type="button"
                aria-label={`Remove ${o.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(o);
                }}
                className="hover:text-[#dc3545]"
              >
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          disabled={disabled}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => !disabled && setOpen(true)}
          placeholder={selected.length ? "" : placeholder}
          className="min-w-[80px] flex-1 bg-transparent px-1 py-0.5 text-gray-800 placeholder:text-gray-400 focus:outline-none disabled:cursor-not-allowed"
        />
        <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
      </div>

      {open && !disabled && (
        <div
          className={`mt-1 w-full rounded border border-gray-200 bg-white shadow-lg ${
            expandInFlow ? "" : "absolute z-30"
          }`}
        >
          {filtered.length > 0 ? (
            <button
              type="button"
              onClick={toggleAll}
              className="block w-full border-b border-gray-100 px-3 py-2 text-left text-sm font-semibold text-[#3482AE] hover:bg-[#eaf4fb]"
            >
              {allFilteredChosen ? "Clear all" : `Select all (${filtered.length})`}
            </button>
          ) : null}
          <ul className="overflow-y-auto py-1" style={{ maxHeight: LIST_MAX_PX }}>
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-gray-400">No results</li>
            ) : (
              filtered.map((o, i) => {
                const on = chosen.has(String(o.value));
                return (
                  <li key={`${o.value}-${i}`}>
                    <button
                      type="button"
                      onClick={() => toggle(o)}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[#eaf4fb] ${
                        on ? "font-medium text-[#3482AE]" : "text-gray-700"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          on ? "border-[#3482AE] bg-[#3482AE] text-white" : "border-gray-300"
                        }`}
                      >
                        {on ? <Check className="h-3 w-3" /> : null}
                      </span>
                      {o.label}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
