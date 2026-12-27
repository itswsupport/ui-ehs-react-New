"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginUser, logoutUser } from "@/services/authService";
import { isPortalLogin, PORTAL_HOME_URL } from "@/config/loginMode";
import { landingPath, resolveRoles, ROLES } from "@/config/roles";
import {
  clearOwnStorage,
  getEmpCode,
  IDLE_TIMEOUT_MINUTES,
  IDLE_TIMEOUT_MS,
  KEYS,
} from "@/config/storage";
import { withBasePath } from "@/lib/basePath";
import { useIdleTimeout } from "@/hooks/useIdleTimeout";

const NO_LOGIN_ACCESS = 1019;

const exitUrl = () => (isPortalLogin ? PORTAL_HOME_URL : withBasePath("/Login"));

const AuthContext = createContext(null);

// `role` is the highest one (it picks the landing page); `roles` is all of them (the menu).
const toUser = (data, roles, empCode) => ({
  empCode,
  role: roles[0],
  roles,
  name: `${data?.userFname || ""} ${data?.userLname || ""}`.trim(),
  designation: data?.designation?.desigName || "",
  home: landingPath(roles[0]),
});

function readStoredSession() {
  try {
    const empCode = getEmpCode();
    // A session saved before roles became a list has no USER_ROLES: sign in again.
    const roles = JSON.parse(sessionStorage.getItem(KEYS.USER_ROLES) || "null");
    if (!empCode || !Array.isArray(roles) || !roles.length) return null;
    // Checked before the first paint: a tab reopened after 30 idle minutes must not
    // show the previous employee's screen even for a second.
    const lastActivity = Number(sessionStorage.getItem(KEYS.LAST_ACTIVITY));
    if (lastActivity && Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
      clearOwnStorage();
      return null;
    }
    return toUser(JSON.parse(sessionStorage.getItem(KEYS.USER_DATA)), roles, empCode);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // In an effect because the provider also renders on the server, where there is no
  // sessionStorage; reading it during render would be a hydration mismatch.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUser(readStoredSession());
    setLoading(false);
  }, []);

  /** Signs in and resolves to the page to open. Throws when the backend refuses. */
  const login = useCallback(async (empCode, password) => {
    const body = await loginUser(empCode, password);
    // 1019: a known employee with no active row in Settings > Login Access. Shown as a warning.
    if (body?.status_code === NO_LOGIN_ACCESS) {
      const err = new Error(body.message || "You do not have access. Please raise a ticket.");
      err.noAccess = true;
      throw err;
    }
    // Some deployments wrap the user in `response`, some return it directly.
    const data = body?.response ?? body;
    if (!data?.username && !data?.authorities) {
      throw new Error(body?.message || "Invalid Employee Code");
    }

    // Roles come from new_ehs_login_access (data.roles, highest first). The authorities
    // fallback only matters if an older backend answers.
    const roles = resolveRoles(data.roles ?? (data.authorities || []).map((a) => a?.authority));
    if (roles[0] === ROLES.UNAUTHORISED) return landingPath(ROLES.UNAUTHORISED);

    clearOwnStorage();
    sessionStorage.setItem(KEYS.USER_DATA, JSON.stringify(data));
    sessionStorage.setItem(KEYS.USER_ROLE, roles[0]);
    sessionStorage.setItem(KEYS.USER_ROLES, JSON.stringify(roles));
    sessionStorage.setItem(KEYS.EMP_CODE, empCode);
    sessionStorage.setItem(KEYS.AUTHORITY, roles[0]);

    const nextUser = toUser(data, roles, empCode);
    setUser(nextUser);
    return nextUser.home;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser(getEmpCode());
    } catch {
      // Losing the server round-trip must not stop the local sign-out.
    }
    clearOwnStorage();
    // A full navigation: dropping `user` here would flash the redirect in ProtectedLayout.
    window.location.href = exitUrl();
  }, []);

  /** Idle logout: same as logout, but tells the user why first (TMS popup). */
  const expireSession = useCallback(async () => {
    try {
      await logoutUser(getEmpCode());
    } catch {
      // As above.
    }
    clearOwnStorage();
    try {
      const { default: Swal } = await import("sweetalert2");
      await Swal.fire({
        icon: "warning",
        title: "Session Expired",
        text: `You were signed out after ${IDLE_TIMEOUT_MINUTES} minutes of inactivity.`,
        timer: 5000,
        timerProgressBar: true,
        confirmButtonColor: "#3482AE",
      });
    } catch {
      // A missing popup must not leave the user on a dead session.
    }
    window.location.href = exitUrl();
  }, []);

  // Runs only while someone is signed in.
  useIdleTimeout({
    enabled: Boolean(user?.empCode),
    timeoutMs: IDLE_TIMEOUT_MS,
    storageKey: KEYS.LAST_ACTIVITY,
    onIdle: expireSession,
  });

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
