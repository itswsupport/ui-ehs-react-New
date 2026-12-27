"use client";

import { useRouter } from "next/navigation";
import { BadgeCheck, Building2, Factory, UserCog } from "lucide-react";
import DashboardCard from "@/components/ui/common/DashboardCard";
import PageTitle from "@/components/ui/common/PageTitle";

// SETTING: one card per master; each card opens its own page under /setting.
const MASTERS = [
  { path: "/setting/company", title: "Company Master", Icon: Building2 },
  { path: "/setting/plant", title: "Plant Master", Icon: Factory },
  { path: "/setting/role", title: "Role Master", Icon: BadgeCheck },
  { path: "/setting/login-access", title: "Login Access", Icon: UserCog },
];

export default function SettingsPage() {
  const router = useRouter();

  return (
    <div className="p-3 sm:p-6">
      <PageTitle title="ADMIN SETTINGS" showBack={false} titleClassName="text-[16px]" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {MASTERS.map(({ path, title, Icon }) => (
          <DashboardCard
            key={path}
            title={title}
            icon={<Icon className="h-5 w-5" />}
            onClick={() => router.push(path)}
          />
        ))}
      </div>
    </div>
  );
}
