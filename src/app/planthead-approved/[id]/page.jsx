"use client";

import { ReadOnlyPermit } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function PlantHeadApprovedPermit() {
  return <ReadOnlyPermit backTo="/plant-head" color={CARD_COLORS.APPROVED} />;
}
