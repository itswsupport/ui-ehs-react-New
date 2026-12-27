"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { HelpCircle, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Footer from "@/components/Footer";
import { isPortalLogin, PORTAL_HOME_URL } from "@/config/loginMode";
import { withBasePath } from "@/lib/basePath";

// Pages that render bare, with or without a session.
const PUBLIC_ROUTES = ["/", "/Login", "/login-check", "/access-denied"];

export default function ProtectedLayout({ children }) {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const isPublic = PUBLIC_ROUTES.includes(usePathname());

  useEffect(() => {
    if (loading || user || isPublic) return;
    if (isPortalLogin) window.location.replace(PORTAL_HOME_URL);
    else router.replace("/Login");
  }, [loading, user, isPublic, router]);

  if (loading) return null;
  if (isPublic) return <>{children}</>;
  if (!user) return null;

  return (
    <div className="flex flex-1 overflow-hidden print:block print:overflow-visible">
      <AppSidebar />
      {/* min-w-0 here and on the table: without it a flex item refuses to shrink below its
          content, and a wide table would push the whole page sideways on a phone. */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden print:block print:overflow-visible">
        {/* 57 matches the sidebar's brand block, so the two form one strip. Change both. */}
        <header
          className="z-10 flex items-center justify-between bg-[#3482AE] px-3 py-2 text-white print:hidden"
          style={{ minHeight: 57 }}
        >
          <SidebarTrigger className="border-none bg-transparent p-0 shadow-none hover:bg-transparent hover:text-white" />
          <div className="flex items-center sm:space-x-4">
            {/* Step-by-step guide in the TMS / VAS style: public/user_manual/help.html. */}
            <a
              href={withBasePath("/user_manual/help.html")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 rounded px-3 py-1.5 transition-colors"
            >
              <HelpCircle className="h-5 w-5" />
              <span>HELP</span>
            </a>
            <button
              onClick={logout}
              className="flex items-center space-x-2 rounded px-3 py-1.5 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span>LOGOUT</span>
            </button>
          </div>
        </header>
        <main
          id="main-content"
          className="flex-1 overflow-auto bg-[#f4f6f9] print:overflow-visible print:bg-white"
        >
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}
