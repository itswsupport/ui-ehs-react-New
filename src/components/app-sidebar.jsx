"use client";

import { usePathname, useRouter } from "next/navigation";
import { Eye, HardHat, Home, LayoutDashboard, LogOut, Settings, ShieldCheck, UserCog } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { menuFor } from "@/config/roles";
import { withBasePath } from "@/lib/basePath";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";

const MENU = {
  "/user": { label: "User", icon: LayoutDashboard },
  "/admin": { label: "Viewer", icon: Eye },
  // Role 4 (old name Plant Head) and role 5 (old name Safety Officer).
  "/plant-head": { label: "Approver 1", icon: UserCog },
  "/safety": { label: "Approver 2", icon: HardHat },
  "/security": { label: "Security", icon: ShieldCheck },
  "/setting": { label: "Admin", icon: Settings },
};

const ITEM_CLASS =
  "flex w-full items-center space-x-3 whitespace-nowrap rounded px-2 py-3 text-left text-[12px] text-white hover:bg-white/10";

function MenuItem({ icon: Icon, label, active, onClick }) {
  return (
    <li>
      <button
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        className={`${ITEM_CLASS} ${active ? "bg-white/20" : ""}`}
      >
        <Icon className="h-7 w-7 shrink-0" />
        <span>{label}</span>
      </button>
    </li>
  );
}

export function AppSidebar() {
  const { user, logout } = useAuth();
  const { setOpenMobile } = useSidebar();
  const router = useRouter();
  const pathname = usePathname();

  // On a phone the menu is a drawer over the page, so it has to close itself.
  const go = (path) => {
    setOpenMobile(false);
    router.push(path);
  };

  const initial = (user?.name || user?.empCode || "U").charAt(0);

  return (
    <Sidebar className="flex h-screen w-[19rem] flex-col bg-[#2492AA] text-[12px] text-white print:hidden">
      <SidebarHeader
        className="justify-center border-b border-white/30 px-4 py-0"
        style={{ height: 57 }}
      >
        <div className="flex items-center space-x-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath("/RUCHA-LOGO-WHITE.png")}
            alt="Rucha Logo"
            style={{ opacity: 0.9, height: 45, width: "auto" }}
          />
          <span className="text-[12px] tracking-wide text-white">REPL WORKPERMIT</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="border-b border-white/60 p-0">
        <div className="flex items-center space-x-3 px-4 py-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#f5f5f5] text-lg font-bold text-[#2492AA]">
            {initial}
          </div>
          <div className="min-w-0">
            <div className="break-words text-[12px] leading-tight text-white">
              {user?.name || "User"}
            </div>
            <div className="text-[12px] tracking-wider text-white/70">
              {user?.designation ? `[${user.designation}]` : user?.empCode}
            </div>
          </div>
        </div>

        <hr className="my-2 border-t border-white/60" />

        <nav className="px-2 py-2">
          <SidebarGroup className="p-0">
            <ul>
              <MenuItem icon={Home} label="Home" onClick={() => go(user?.home || "/")} />
              {menuFor(user?.roles).map((path) => (
                <MenuItem
                  key={path}
                  {...MENU[path]}
                  active={pathname === path || pathname?.startsWith(`${path}/`)}
                  onClick={() => go(path)}
                />
              ))}
              <MenuItem icon={LogOut} label="Logout" onClick={logout} />
            </ul>
          </SidebarGroup>
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}
