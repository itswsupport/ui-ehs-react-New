"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

// Blue page heading + optional BACK button. Mirrors the reference PageTitle.
//
// titleClassName lets a page size its own heading — the four dashboards pass text-[16px].
// Note the root font-size is 12px (globals.css), so every rem-based Tailwind size is
// scaled: text-lg lands on 13.5px and text-base on 12px. Pass an explicit px value when an
// exact size is wanted.
// onBack overrides what Back does. Without it Back is router.back(), which is right for a
// real page; a view rendered INSIDE another page has no history entry of its own, so it
// passes a handler that just closes itself.
//
// barColor turns the whole heading into a coloured bar — the same one DataTable draws for
// its title (12px uppercase white on the active card's colour), so a ticket opened from a
// dashboard is headed exactly like the list it replaced. Without it the heading is the
// ordinary blue text.
//
// The bar rounds only its TOP corners and carries no bottom margin, so the card beneath it
// sits flush against it and the two read as one block. That card is expected to round only
// its bottom corners in turn.
export default function PageTitle({
  title,
  subtitle,
  actions,
  showBack = true,
  titleClassName,
  onBack,
  barColor,
}) {
  const router = useRouter();
  const bar = Boolean(barColor);
  return (
    <div
      className={cn(
        "flex items-center justify-between",
        bar ? "rounded-t-[3px] px-3 py-2" : "mb-4"
      )}
      style={bar ? { backgroundColor: barColor } : undefined}
    >
      <div>
        <h1
          className={cn(
            "font-bold",
            bar ? "text-[12px] font-semibold uppercase text-white" : "text-lg text-[#3482AE]",
            titleClassName
          )}
        >
          {title}
        </h1>
        {subtitle ? (
          <p className={cn("text-xs", bar ? "text-white/80" : "text-gray-500")}>{subtitle}</p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        {actions}
        {showBack ? (
          <button
            onClick={() => (onBack ? onBack() : router.back())}
            className={cn(
              "flex items-center gap-1 rounded px-3 py-1.5 text-xs font-semibold print:hidden",
              // On a coloured bar a solid blue button fights the background, so Back becomes
              // a white-on-translucent chip that works over any of the card colours.
              bar
                ? "bg-white/25 text-white hover:bg-white/40"
                : "bg-[#3482AE] text-white hover:bg-[#2a6d8f]"
            )}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
        ) : null}
      </div>
    </div>
  );
}
