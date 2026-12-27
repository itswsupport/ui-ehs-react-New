// Every sessionStorage key this app owns. The names are the old app's.
export const KEYS = {
  USER_DATA: "user_data",
  USER_ROLE: "user_role",
  USER_ROLES: "user_roles",
  EMP_CODE: "global_emp_code",
  AUTHORITY: "global_authority",
  PLANT_HEAD: "plantHead",
  PLANT_HR: "plantHr",
  MAINT_HEAD: "maintHead",
  // Time of the last click / key / scroll, for the 30-minute idle logout.
  LAST_ACTIVITY: "ehs_last_activity",
};

/** Signed out after this long with no activity. Any activity starts it again from 0. */
export const IDLE_TIMEOUT_MINUTES = 30;
export const IDLE_TIMEOUT_MS = IDLE_TIMEOUT_MINUTES * 60 * 1000;

// Which card is open on each dashboard, so Back from a permit returns to the same list.
export const VIEW_KEYS = {
  USER: "user_active_view",
  ADMIN: "admin_active_screen",
  PLANT_HEAD: "planthead_active_view",
  SAFETY: "safety_active_view",
};

export const getEmpCode = () => sessionStorage.getItem(KEYS.EMP_CODE);

/** Removes this app's own keys only — the portal may share the origin. */
export const clearOwnStorage = () =>
  [...Object.values(KEYS), ...Object.values(VIEW_KEYS)].forEach((key) =>
    sessionStorage.removeItem(key)
  );
