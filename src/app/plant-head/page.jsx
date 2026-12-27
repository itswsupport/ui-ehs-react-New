"use client";

import { approverCards } from "@/components/permit/approverCards";
import PermitDashboard from "@/components/permit/PermitDashboard";
import { VIEW_KEYS } from "@/config/storage";
import { getPlantHeadPermits } from "@/services/permitService";

const CARDS = approverCards({
  fetchList: getPlantHeadPermits,
  pathPrefix: "/planthead",
  titles: {
    pending: "Pending for Approval Details",
    approved: "Approved Details",
    rejected: "Rejected Details",
  },
});

export default function PlantHeadDashboard() {
  return (
    <PermitDashboard title="Approver 1 Dashboard" storageKey={VIEW_KEYS.PLANT_HEAD} cards={CARDS} />
  );
}
