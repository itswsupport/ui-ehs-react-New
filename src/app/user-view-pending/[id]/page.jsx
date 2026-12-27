"use client";

import { ReadOnlyPermit } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function UserPendingPermit() {
  return <ReadOnlyPermit backTo="/user" color={CARD_COLORS.PENDING} status="Pending" />;
}
