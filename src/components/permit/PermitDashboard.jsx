"use client";

import { useState } from "react";
import PageTitle from "@/components/ui/common/PageTitle";
import SmallBox from "@/components/ui/common/SmallBox";
import PermitList from "./PermitList";

const DEFAULT_VIEW = "pending";
const GRID = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };

let reloadChecked = false;

/**
 * The card to open on. Back from a permit returns to the card it was opened from, while
 * refreshing the dashboard itself starts again at Pending.
 *
 * The navigation entry describes the whole life of the document, so it is consulted once:
 * otherwise every later in-app visit would still look like a refresh.
 */
function initialView(storageKey, cards) {
  const nav = performance.getEntriesByType("navigation")[0];
  const refreshedHere =
    !reloadChecked &&
    nav?.type === "reload" &&
    new URL(nav.name).pathname === window.location.pathname;
  reloadChecked = true;
  if (refreshedHere) sessionStorage.removeItem(storageKey);

  const saved = sessionStorage.getItem(storageKey);
  return cards.some((c) => c.key === saved) ? saved : DEFAULT_VIEW;
}

/**
 * Row of cards with the selected card's content below.
 * A card has either `list` (props for PermitList) or `render(showDefault)`.
 */
export default function PermitDashboard({ title, storageKey, cards }) {
  const [view, setView] = useState(() => initialView(storageKey, cards));

  const show = (key) => {
    sessionStorage.setItem(storageKey, key);
    setView(key);
  };

  const card = cards.find((c) => c.key === view);

  return (
    <div className="p-3 sm:p-6">
      <PageTitle title={title} showBack={false} titleClassName="text-[16px]" />
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${GRID[cards.length]}`}>
        {cards.map((c) => (
          <SmallBox
            key={c.key}
            title={c.title}
            icon={c.icon}
            bgColor={c.color}
            active={c.key === view}
            onClick={() => show(c.key)}
          />
        ))}
      </div>
      <div className="mt-6">
        {card.render ? (
          card.render(() => show(DEFAULT_VIEW))
        ) : (
          <PermitList key={view} color={card.color} {...card.list} />
        )}
      </div>
    </div>
  );
}
