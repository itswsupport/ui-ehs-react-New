"use client";

import { CheckCircle2, FileCheck, Loader2, XCircle } from "lucide-react";
import PermitDashboard from "@/components/permit/PermitDashboard";
import { CARD_COLORS } from "@/config/colors";
import { VIEW_KEYS } from "@/config/storage";
import { getAdminPermits } from "@/services/permitService";

const list = (title, status) => ({
  title,
  fetchList: () => getAdminPermits(status),
  viewPath: "/WorkPermintAdminView",
  showEmployee: true,
});

const CARDS = [
  {
    key: "pending",
    title: "Pending for Approval Details",
    icon: Loader2,
    color: CARD_COLORS.PENDING,
    list: list("Pending Approval List", 0),
  },
  {
    key: "closer",
    title: "Pending for Closure Details",
    icon: FileCheck,
    color: CARD_COLORS.CLOSURE,
    list: list("Pending Closure List", 4),
  },
  {
    key: "approved",
    title: "Approved Details",
    icon: CheckCircle2,
    color: CARD_COLORS.APPROVED,
    list: list("Approval Details", 1),
  },
  {
    key: "rejected",
    title: "Rejected Details",
    icon: XCircle,
    color: CARD_COLORS.REJECTED,
    list: list("Rejected Details", 2),
  },
];

export default function AdminDashboard() {
  return <PermitDashboard title="Viewer Dashboard" storageKey={VIEW_KEYS.ADMIN} cards={CARDS} />;
}
