"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

// How tall the option list is allowed to get, in CSS pixels. In expandInFlow mode this is
// also how far the card around it can grow while the list is open — the employee directory
// runs to thousands of names and would otherwise open a card the height of the building.
// Past this the list scrolls.
const LIST_MAX_PX = 240;

// Lightweight searchable dropdown (select2-style) styled to match the app's
// native selects. `options` = [{ value, label }]. Options are keyed by index so
// duplicate labels/values can never cause a React key collision.
//
// expandInFlow decides where the open list goes:
//
//   false (default) — it floats over the page. Right for a form of short fields, like Add
//                     Ticket, where a list that pushed its own row down would shove
//                     everything below it around every time somebody opened one.
//   true            — it sits in normal flow and the container grows to fit. Right for the
//                     ticket action panel, where floating meant the list covered the Submit
//                     button below it.
export default function SearchableSelect({
  value,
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

  // Close on outside click.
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

  // Nothing chosen yet ("" / null) must show the placeholder, even if some option's value is
  // empty too.
  const hasValue = value !== "" && value !== null && value !== undefined;
  const selected = hasValue ? options.find((o) => String(o.value) === String(value)) : undefined;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => String(o.label).toLowerCase().includes(q)) : options;
  }, [options, query]);

  const choose = (opt) => {
    onChange(opt.value);
    setOpen(false);
    setQuery("");
  };

  const openMenu = () => {
    if (disabled) return;
    setOpen(true);
    setQuery("");
    inputRef.current?.focus();
  };

  // The field is the search box: while open you type directly in it; while
  // closed it simply shows the selected label (or placeholder).
  return (
    <div ref={ref} className={`relative ${className}`}>
      <div
        onClick={openMenu}
        className={`flex w-full items-center justify-between rounded border border-gray-300 px-3 py-2 text-left text-sm focus-within:border-[#3482AE] focus-within:ring-1 focus-within:ring-[#3482AE] ${
          disabled ? "cursor-not-allowed bg-gray-100" : "cursor-text"
        }`}
      >
        <input
          ref={inputRef}
          type="text"
          disabled={disabled}
          value={open ? query : selected ? selected.label : ""}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => !disabled && setOpen(true)}
          placeholder={selected ? selected.label : placeholder}
          className="w-full bg-transparent text-gray-800 placeholder:text-gray-400 focus:outline-none disabled:cursor-not-allowed disabled:text-gray-400"
        />
        <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
      </div>

      {open && !disabled && (
        <div
          className={`mt-1 w-full rounded border border-gray-200 bg-white shadow-lg ${
            expandInFlow ? "" : "absolute z-30"
          }`}
        >
          <ul className="overflow-y-auto py-1" style={{ maxHeight: LIST_MAX_PX }}>
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-gray-400">No results</li>
            ) : (
              filtered.map((o, i) => (
                <li key={`${o.value}-${i}`}>
                  <button
                    type="button"
                    onClick={() => choose(o)}
                    className={`block w-full px-3 py-2 text-left text-sm hover:bg-[#eaf4fb] ${
                      hasValue && String(o.value) === String(value)
                        ? "bg-[#eaf4fb] font-medium text-[#3482AE]"
                        : "text-gray-700"
                    }`}
                  >
                    {o.label}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
