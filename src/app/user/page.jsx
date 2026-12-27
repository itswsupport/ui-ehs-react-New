"use client";

import { CheckCircle2, CirclePlus, FileCheck, Loader2, XCircle } from "lucide-react";
import PermitDashboard from "@/components/permit/PermitDashboard";
import { NewPermitForm } from "@/components/permit/PermitForm";
import { CARD_COLORS } from "@/config/colors";
import { VIEW_KEYS } from "@/config/storage";
import { getUserPermits } from "@/services/permitService";

const CARDS = [
  {
    key: "workpermit",
    title: "New Request",
    icon: CirclePlus,
    color: CARD_COLORS.NEW,
    render: (showDefault) => <NewPermitForm onDone={showDefault} />,
  },
  {
    key: "pending",
    title: "Pending for Approval",
    icon: Loader2,
    color: CARD_COLORS.PENDING,
    list: {
      title: "User Pending List",
      fetchList: () => getUserPermits(0),
      viewPath: "/user-view-pending",
    },
  },
  {
    key: "closer",
    title: "Pending for Closure",
    icon: FileCheck,
    color: CARD_COLORS.CLOSURE,
    list: {
      title: "User Pending Closure Details",
      fetchList: () => getUserPermits(4),
      viewPath: "/user-work-permit",
    },
  },
  {
    key: "approved",
    title: "Approved Request",
    icon: CheckCircle2,
    color: CARD_COLORS.APPROVED,
    list: {
      title: "User Approved List Details",
      fetchList: () => getUserPermits(1),
      viewPath: "/user-approved",
    },
  },
  {
    key: "rejected",
    title: "Rejected Request",
    icon: XCircle,
    color: CARD_COLORS.REJECTED,
    list: {
      title: "User Rejected Details",
      fetchList: () => getUserPermits(2),
      viewPath: "/user-rejected",
    },
  },
];

export default function UserDashboard() {
  return <PermitDashboard title="User Dashboard" storageKey={VIEW_KEYS.USER} cards={CARDS} />;
}
