// Pure helpers shared by the permit lists, forms and views.

export const EHS_ACTION = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
  SUBMITTED: 3,
  CLOSURE: 4,
  // A level with no approver for the plant was passed over (dynamic Approver-1 / Approver-2 flow).
  SKIPPED: 5,
  REJECTED_ALT: 22,
  RESUBMITTED: 33,
};

export const DAYS = [1, 2, 3, 4, 5, 6, 7];
export const MAX_WORKMEN = 8;

/** Longest comment on approve / reject / re-submit / close. */
export const COMMENT_MAX = 500;

/* ---- ids in the URL ------------------------------------------------------------ */

export const encodeId = (id) => btoa(String(id));

/** null when the segment is missing or is not something encodeId produced. */
export function decodeId(segment) {
  try {
    return segment ? atob(decodeURIComponent(segment)) : null;
  } catch {
    return null;
  }
}

/* ---- dates --------------------------------------------------------------------- */

const pad = (n) => String(n).padStart(2, "0");

/** Local calendar date, YYYY-MM-DD. */
export const todayISO = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** hh:mm AM/PM */
export const time12 = (d = new Date()) =>
  `${pad(d.getHours() % 12 || 12)}:${pad(d.getMinutes())} ${d.getHours() >= 12 ? "PM" : "AM"}`;

// The backend stores times as "03:56 PM"; <input type="time"> works in "15:56".

/** "15:56" -> "03:56 PM" */
export function toStoredTime(value) {
  const [h, m] = value.split(":").map(Number);
  return value ? time12(new Date(2000, 0, 1, h, m)) : "";
}

/** "03:56 PM" or "15:56" -> "15:56"; "" when it is not a time. */
export function toInputTime(value) {
  const match = /^\s*(\d{1,2}):(\d{2})(?::\d{2})?\s*([AP]M)?\s*$/i.exec(value ?? "");
  if (!match) return "";
  const [, h, m, half] = match;
  const hours = half ? (Number(h) % 12) + (half.toUpperCase() === "PM" ? 12 : 0) : Number(h);
  return `${pad(hours)}:${m}`;
}

/** YYYY-MM-DD -> DD/MM/YYYY; anything else is shown as it came. */
export function formatDate(value) {
  const text = String(value ?? "").trim();
  if (!text) return "-";
  const parts = text.split("-");
  return parts.length === 3 ? parts.map((p) => p.trim()).reverse().join("/") : text;
}

/* ---- reading a permit ---------------------------------------------------------- */

/** The most recently added contractor, or the single contractorModel on older rows. */
export const contractorOf = (permit) =>
  permit?.contractorModelList?.at?.(-1) ?? permit?.contractorModel ?? {};

export const plantOf = (permit) => permit?.plant?.plantInfo || permit?.plant?.plantCode || "";

const personCode = (p) => p?.employeeCode || p?.empCode || p?.username || "";

const personName = (p) =>
  `${p?.employeeFname || p?.userFname || p?.firstName || ""} ${
    p?.employeeLname || p?.userLname || p?.lastName || ""
  }`.trim();

/**
 * Employees as { value: code, label: "NAME - CODE" } for a dropdown. Records without an
 * employee code (test rows like "ITSW TESTING EMP") are left out: they cannot be chosen.
 */
export const employeeOptions = (employees) =>
  employees.filter(personCode).map((e) => ({
    value: personCode(e),
    label: `${personName(e)} - ${personCode(e)}`,
  }));

/** employee code -> name */
export const employeeNameMap = (employees) =>
  Object.fromEntries(
    employees.filter(personCode).map((e) => [String(personCode(e)), personName(e)])
  );

/**
 * Who raised the permit. The admin and security lists return only an employee code, so the
 * name is looked up; the approval lists embed the user.
 */
export function requesterName(row, namesByCode = {}) {
  const person =
    row.user || row.userModel || row.employee || row.employeeModel || row.regByUser || {};
  const code = personCode(person) || row.regBy || personCode(row);
  return personName(person) || personName(row) || namesByCode[String(code)] || "-";
}

/* ---- writing a permit ---------------------------------------------------------- */

/**
 * The workmen as the backend expects them: array1[]..array8[], each exactly
 * [name, insuranceNo], with unused rows sent empty.
 */
export function appendWorkmen(params, workmen) {
  for (let i = 0; i < MAX_WORKMEN; i++) {
    params.append(`array${i + 1}[]`, (workmen[i]?.name || "").trim());
    params.append(`array${i + 1}[]`, (workmen[i]?.insuranceNo || "").trim());
  }
  return params;
}
