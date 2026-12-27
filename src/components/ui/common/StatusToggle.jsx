"use client";

/** Active / Inactive switch: blue when Active, grey when Inactive. `locked` shows why it can't change. */
export default function StatusToggle({ active, busy, onToggle, locked }) {
  const title = locked || (active ? "Active: click to make Inactive" : "Inactive: click to make Active");
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      title={title}
      disabled={busy}
      onClick={onToggle}
      className="flex items-center gap-2 disabled:cursor-wait disabled:opacity-60"
    >
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          active ? "bg-[#3482AE]" : "bg-gray-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
            active ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </span>
      <span className={`text-[12px] font-medium ${active ? "text-[#3482AE]" : "text-gray-500"}`}>
        {active ? "Active" : "Inactive"}
      </span>
    </button>
  );
}
