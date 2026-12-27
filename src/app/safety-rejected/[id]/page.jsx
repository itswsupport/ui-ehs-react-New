"use client";

import { ReadOnlyPermit } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function SafetyRejectedPermit() {
  return <ReadOnlyPermit backTo="/safety" color={CARD_COLORS.REJECTED} />;
}
