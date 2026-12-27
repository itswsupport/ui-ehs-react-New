import { Exo } from "next/font/google";
// The grid build only, as in TMS (which loads it from a CDN). Bundled here so the layout
// does not depend on the internet. Before globals.css, so Tailwind wins ties.
import "bootstrap/dist/css/bootstrap-grid.min.css";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import FontOverride from "@/components/ui/FontOverride";
import ProtectedLayoutWrapper from "@/components/ProtectedLayoutWrapper";
import { withBasePath } from "@/lib/basePath";

const exo = Exo({
  variable: "--font-exo",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata = {
  title: "REPL WORKPERMIT",
  description: "Environment, Health & Safety - Work Permit",
  icons: { icon: withBasePath("/RUCHA-LOGO.png") },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${exo.variable} antialiased flex h-screen overflow-hidden print:block print:h-auto print:overflow-visible`}
        suppressHydrationWarning
      >
        <AuthProvider>
          <SidebarProvider className="print:block">
            <FontOverride />
            <ProtectedLayoutWrapper>{children}</ProtectedLayoutWrapper>
          </SidebarProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
