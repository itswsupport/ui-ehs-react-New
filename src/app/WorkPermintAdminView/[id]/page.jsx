"use client";

import { ReadOnlyPermit } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function AdminPermit() {
  return <ReadOnlyPermit backTo="/admin" color={CARD_COLORS.CLOSURE} signedOn="registered" />;
}
