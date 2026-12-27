"use client";

import { ReadOnlyPermit } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function SecurityPermit() {
  return <ReadOnlyPermit backTo="/security" color={CARD_COLORS.CLOSURE} signedOn="registered" />;
}
