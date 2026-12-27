import { apiGet, apiGetBlob, apiPostForm, apiPostMultipart, apiPostQuery, apiPutForm } from "@/lib/api";
import { getEmpCode } from "@/config/storage";
import { saveBlob, showInNewTab } from "@/lib/attachments";
import { appendWorkmen, DAYS } from "@/lib/permit";

/* ---- lists --------------------------------------------------------------------- */

// The lists below need the signed-in employee's code. When the session is already empty (idle
// logout in another tab, storage cleared) the request is not sent at all: axios would drop the
// missing parameter and the backend would refuse it. An empty list comes back instead, and the
// login check moves the page to the sign-in screen.
const NO_SESSION = Promise.resolve({ status_code: 200, message: "No session", response: [] });
const forEmployee = (request) => {
  const empCode = getEmpCode();
  return empCode ? request(empCode) : NO_SESSION;
};

// status: 0 pending, 1 approved, 2 rejected, 4 awaiting closure
export const getUserPermits = (status) =>
  forEmployee((empCode) => apiGet("user_pending_request/list", { emp_code: empCode, status }));

// Viewer dashboard: ADMIN SETTINGS sees every plant, VIEWER only the plants of their Login Access.
export const getAdminPermits = (status) =>
  forEmployee((empCode) => apiGet("admin_pending_request/list", { status, emp_code: empCode }));

const getApprovals = (level, action) =>
  forEmployee((empCode) =>
    apiGet("plant_head_pending/list", {
      ehs_action_autho: empCode,
      ehs_action: action,
      ehs_autho_level: level,
    })
  );

export const getPlantHeadPermits = (action) => getApprovals(1, action);
export const getSafetyPermits = (action) => getApprovals(2, action);

export const getSecurityPermits = (status) => {
  const now = new Date();
  return apiGet("security_request/list", {
    status,
    // The backend names this plant_code; the security login's own code is what it expects.
    plant_code: getEmpCode(),
    monthName: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-`,
  });
};

/* ---- one permit ---------------------------------------------------------------- */

export const getPermitDetails = (id) => apiGet("workPermitDetails", { work_id: id });
export const getPermitHistory = (id) => apiGet("work_permit_history", { work_id: id });
/** With empCode: only the plants where that employee has the USER role. Without: every plant. */
export const getPlants = (empCode) => apiGet("plant/list", empCode ? { emp_code: empCode } : undefined);

/** response: [] when at least one approver (Approver-1 or Approver-2) is assigned, otherwise one warning. */
export const getPlantApproverWarnings = (plantId) => apiGet("plant/approver_check", { plantId });

/** `fields` uses the backend's own spelling: complectionDate, ContactNo, ProactiveEque. */
export const savePermit = (fields, workmen) =>
  apiPostForm("workpermit/save", appendWorkmen(new URLSearchParams(fields), workmen));

/** Re-submit a rejected permit. Not the same endpoint as closePermit's work_permit/update. */
export const resubmitPermit = (fields, workmen) =>
  apiPostForm("workpermit/update", appendWorkmen(new URLSearchParams(fields), workmen));

export const closePermit = (fields) => apiPutForm("work_permit/update", fields);

/**
 * The file next to the comment, sent AFTER Approve / Reject, Re-Submit or Close was saved: the
 * backend keeps it with the step the signed-in employee just did on permit `workId`.
 */
export const uploadActionAttachment = (workId, file) =>
  apiPostMultipart("work_permit/action_attachment", { work_id: workId, emp_code: getEmpCode(), file });

// A history row's attachment as a Blob. The backend answers 404 with a plain-text reason
// ("No attachment found." / "...no longer on the server.") when it cannot send the file.
const fetchActionAttachment = async (actionId) => {
  try {
    return await apiGetBlob("work_permit/action_attachment", { id: actionId, download: true });
  } catch (e) {
    const reason = e?.response?.data instanceof Blob ? await e.response.data.text() : "";
    throw new Error(reason || "Could not open the attachment.");
  }
};

/** History eye: opens the file in a new tab (TMS viewTicketFile). */
export const viewActionAttachment = async (actionId) => {
  const win = window.open("", "_blank"); // before the await, or the popup blocker stops it
  try {
    showInNewTab(await fetchActionAttachment(actionId), win);
  } catch (e) {
    if (win) win.close();
    throw e;
  }
};

/** History download icon: saves the file under its own name (TMS downloadTicketFile). */
export const downloadActionAttachment = async (actionId, fileName) =>
  saveBlob(await fetchActionAttachment(actionId), fileName);

/** The backend stores NULL over the name unless it arrives as workmenName. */
export const updateAttendance = ({ id, name, insuranceNo, days }) =>
  apiPostForm("workerAttendance/update", {
    id,
    workmenName: name,
    workmenInsuranceNo: insuranceNo,
    ...Object.fromEntries(DAYS.map((d, i) => [`day${d}`, days[i] ?? 0])),
  });

/* ---- approvals ----------------------------------------------------------------- */

export const plantHeadAction = (payload) => apiPostForm("plant_head_action", payload);

export const safetyAction = (payload) =>
  apiPostQuery("sefty_officer_action", { ...payload, ehsLevelOf: 2 });
