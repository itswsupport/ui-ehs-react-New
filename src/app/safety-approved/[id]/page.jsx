"use client";

import { ReadOnlyPermit } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function SafetyApprovedPermit() {
  return <ReadOnlyPermit backTo="/safety" color={CARD_COLORS.APPROVED} status="Approved" />;
}
