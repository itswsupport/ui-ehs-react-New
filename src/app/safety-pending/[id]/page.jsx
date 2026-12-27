"use client";

import ApprovalPermit from "@/components/permit/ApprovalPermit";
import { safetyAction } from "@/services/permitService";

export default function SafetyPendingPermit() {
  return <ApprovalPermit backTo="/safety" submitAction={safetyAction} />;
}
