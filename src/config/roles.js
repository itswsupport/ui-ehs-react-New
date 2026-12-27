// The app's own role keys. The backend sends fixed keys (LoginUser.roles) for the roles in
// db_ems.new_ehs_login_access; an employee with no row there cannot sign in at all (code 1019).
// ROLE_ALIASES maps each name it may send onto one of these keys.
// USER (role id 6, was SECURITY until 2026-12-27) raises work permits for its own plants only.
export const ROLES = {
  SUPER_ADMIN: "SUPER-ADMIN",
  ADMIN: "ADMIN",
  MD: "MD",
  PLANT_HEAD: "PLANT HEAD",
  SAFETY_OFFICER: "SAFETY OFFICER",
  USER: "USER",
  UNAUTHORISED: "UNAUTHORISED",
};

// Highest first. The first role a person holds decides the page they land on.
const PRIORITY = [
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN,
  ROLES.MD,
  ROLES.SAFETY_OFFICER,
  ROLES.PLANT_HEAD,
  ROLES.USER,
];

/**
 * The roles the backend sent, known ones only, highest first. None known = UNAUTHORISED
 * (access denied), which also wins when an older backend sends it.
 */
// Role id 1 is shown as ADMIN SETTINGS and role id 2 as VIEWER; the old names still work.
const ROLE_ALIASES = {
  "ADMIN SETTINGS": ROLES.SUPER_ADMIN,
  "SUPER ADMIN": ROLES.SUPER_ADMIN,
  SUPERADMIN: ROLES.SUPER_ADMIN,
  VIEWER: ROLES.ADMIN,
};

// Case, spaces, hyphens and underscores do not matter: "Super_Admin" = "SUPER ADMIN".
function normalise(name) {
  const key = String(name || "").trim().toUpperCase().replace(/[\s_-]+/g, " ");
  return ROLE_ALIASES[key] || key;
}

export function resolveRoles(names = []) {
  const clean = names.map(normalise);
  if (clean.includes(ROLES.UNAUTHORISED)) return [ROLES.UNAUTHORISED];
  const roles = PRIORITY.filter((role) => clean.includes(role));
  return roles.length ? roles : [ROLES.UNAUTHORISED];
}

/** The dashboard each role opens on. */
export function landingPath(role) {
  switch (role) {
    case ROLES.SAFETY_OFFICER:
      return "/safety";
    case ROLES.SUPER_ADMIN:
      return "/setting";
    case ROLES.ADMIN:
    case ROLES.MD:
      return "/admin";
    case ROLES.PLANT_HEAD:
      return "/plant-head";
    case ROLES.UNAUTHORISED:
      return "/access-denied";
    default:
      return "/user";
  }
}

/**
 * Sidebar entries per role, by path. Only USER gets the User dashboard (raise a work permit):
 * a viewer or approver who should also raise permits needs the USER role too.
 */
export const ROLE_MENU = {
  // ADMIN (role 1) manages the masters only: no Viewer dashboard (user's rule, 2026-12-27).
  // To also see permits, give the VIEWER role in Login Access.
  [ROLES.SUPER_ADMIN]: ["/setting"],
  [ROLES.ADMIN]: ["/admin"],
  [ROLES.MD]: ["/admin"],
  [ROLES.SAFETY_OFFICER]: ["/admin", "/safety"],
  [ROLES.PLANT_HEAD]: ["/plant-head"],
  [ROLES.USER]: ["/user"],
};

// The order the sidebar lists its entries in, whichever roles they came from.
const MENU_ORDER = ["/user", "/plant-head", "/safety", "/admin", "/setting"];

/** Every page any of these roles may open, once each: a person with several roles sees all. */
export function menuFor(roles = []) {
  const paths = new Set(roles.flatMap((role) => ROLE_MENU[role] || []));
  return MENU_ORDER.filter((path) => paths.has(path));
}
