"use client";

import PermitList from "@/components/permit/PermitList";
import PageTitle from "@/components/ui/common/PageTitle";
import { CARD_COLORS } from "@/config/colors";
import { getSecurityPermits } from "@/services/permitService";

const fetchApproved = () => getSecurityPermits(1);

export default function SecurityDashboard() {
  return (
    <div className="p-3 sm:p-6">
      <PageTitle title="Security Dashboard" showBack={false} titleClassName="text-[16px]" />
      <PermitList
        title="Work Permit Request List"
        color={CARD_COLORS.CLOSURE}
        fetchList={fetchApproved}
        viewPath="/security-pending"
        showEmployee
      />
    </div>
  );
}
