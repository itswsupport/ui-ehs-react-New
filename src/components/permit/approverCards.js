import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { CARD_COLORS } from "@/config/colors";
import { EHS_ACTION } from "@/lib/permit";

const CARDS = [
  { key: "pending", label: "Pending", icon: Loader2, color: CARD_COLORS.PENDING, action: EHS_ACTION.PENDING },
  { key: "approved", label: "Approved", icon: CheckCircle2, color: CARD_COLORS.APPROVED, action: EHS_ACTION.APPROVED },
  { key: "rejected", label: "Rejected", icon: XCircle, color: CARD_COLORS.REJECTED, action: EHS_ACTION.REJECTED },
];

/** The three cards of an approver. pathPrefix "/safety" opens /safety-pending/:id and so on. */
export const approverCards = ({ fetchList, pathPrefix, titles }) =>
  CARDS.map(({ key, label, icon, color, action }) => ({
    key,
    title: `${label} Request`,
    icon,
    color,
    list: {
      title: titles[key],
      fetchList: () => fetchList(action),
      viewPath: `${pathPrefix}-${key}`,
      approvals: true,
      showEmployee: true,
    },
  }));
