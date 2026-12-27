"use client";

import { ReadOnlyPermit } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function UserApprovedPermit() {
  return <ReadOnlyPermit backTo="/user" color={CARD_COLORS.APPROVED} status="Approved" />;
}
