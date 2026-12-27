// How people without a session get in: 'local' shows /Login, 'portal' sends them to the
// REPL portal. NEXT_PUBLIC_* is inlined at build time.
export const isPortalLogin = process.env.NEXT_PUBLIC_LOGIN_MODE === "portal";

export const PORTAL_HOME_URL =
  process.env.NEXT_PUBLIC_PORTAL_URL ||
  "https://replportal.co.in:8443/portal/dashboard.jsp";
