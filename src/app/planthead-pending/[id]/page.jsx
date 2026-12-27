"use client";

import ApprovalPermit from "@/components/permit/ApprovalPermit";
import { plantHeadAction } from "@/services/permitService";

export default function PlantHeadPendingPermit() {
  return <ApprovalPermit backTo="/plant-head" submitAction={plantHeadAction} />;
}
