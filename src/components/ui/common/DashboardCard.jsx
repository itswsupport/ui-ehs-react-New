"use client";

// A blue clickable tile: icon above, uppercase title below. Same look as the AMS Setting cards.
export default function DashboardCard({ title, icon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[80px] w-full flex-col items-center justify-center rounded-[3px] bg-[#3482AE] p-4 text-center text-white shadow-md transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
    >
      {icon ? <div className="mb-1">{icon}</div> : null}
      <p className="text-[12px] font-medium uppercase">{title}</p>
    </button>
  );
}
