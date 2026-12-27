"use client";

import { approverCards } from "@/components/permit/approverCards";
import PermitDashboard from "@/components/permit/PermitDashboard";
import { VIEW_KEYS } from "@/config/storage";
import { getSafetyPermits } from "@/services/permitService";

const CARDS = approverCards({
  fetchList: getSafetyPermits,
  pathPrefix: "/safety",
  titles: {
    pending: "Pending for Approval Details",
    approved: "Approved Details",
    rejected: "Rejected Details",
  },
});

export default function SafetyDashboard() {
  return (
    <PermitDashboard title="Approver 2 Dashboard" storageKey={VIEW_KEYS.SAFETY} cards={CARDS} />
  );
}
