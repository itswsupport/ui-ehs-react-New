"use client";

import { ResubmitForm } from "@/components/permit/PermitForm";
import { PermitPage } from "@/components/permit/PermitPage";
import { CARD_COLORS } from "@/config/colors";

export default function UserRejectedPermit() {
  return (
    <PermitPage backTo="/user" color={CARD_COLORS.REJECTED}>
      {(props) => <ResubmitForm {...props} />}
    </PermitPage>
  );
}
