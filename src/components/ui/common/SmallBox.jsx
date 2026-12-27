// Coloured dashboard card, same tile as the TMS dashboards. A real button, so the cards
// can be reached and opened from the keyboard.
export default function SmallBox({ title, icon: Icon, bgColor, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      style={{ backgroundColor: bgColor }}
      className="flex h-[78px] w-full flex-col items-center justify-center rounded-[4px] px-4 text-center text-white shadow-md transition-all duration-200 hover:brightness-95"
    >
      <span className="flex h-8 items-center justify-center">
        <Icon className="h-7 w-7" strokeWidth={2.5} />
      </span>
      <span className="mt-1 text-[13px] uppercase">{title}</span>
    </button>
  );
}
