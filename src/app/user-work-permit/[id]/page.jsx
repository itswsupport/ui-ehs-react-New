"use client";

import ClosePermit from "@/components/permit/ClosePermit";
import { PermitPage } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function UserClosurePermit() {
  return (
    <PermitPage backTo="/user" color={CARD_COLORS.CLOSURE}>
      {(props) => <ClosePermit {...props} />}
    </PermitPage>
  );
}
