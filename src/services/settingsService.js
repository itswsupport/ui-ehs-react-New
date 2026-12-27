import { apiGet, apiPostForm, apiPutForm } from "@/lib/api";

export const getEmployees = () => apiGet("emp/list");
export const getCompanies = () => apiGet("company/list");
export const getPlantMaster = () => apiGet("plant_master/list");

// new_ehs_role and new_ehs_login_access (company -> plant -> role -> employee).
export const getNewRoles = () => apiGet("new_role/list"); // Active roles only (for Login Access)

// Role Master: every role, adding one, Active/Inactive.
export const getAllNewRoles = () => apiGet("new_role/all");
/** { role, description } */


export const saveNewRole = (role) => apiPostForm("new_role/save", role);
/** Edit a role: { id, role, description } */
export const updateNewRole = (role) => apiPutForm("new_role/update", role);
/** Delete a role: status becomes -1 and it is no longer listed. */
export const deleteNewRole = (id) => apiPutForm("new_role/delete", { id });
/** status: 1 = Active, 0 = Inactive */
export const setNewRoleStatus = (id, status) => apiPutForm("new_role/status", { id, status });
export const getNewAccessList = () => apiGet("new_login_access/list");

/** { companyName, plantCode, roleId, empCode, regBy } */
export const saveNewAccess = (access) => apiPostForm("new_login_access/save", access);

/** One row for the employee, saved as plant_code "1001,1002", role_id "2,4": { plantCodes: [1001, 1002], roleIds: [2, 4], empCode, regBy } */
export const saveNewAccessMultiple = ({ plantCodes, roleIds, ...rest }) =>
  apiPostForm("new_login_access/save_multiple", {
    ...rest,
    plantCodes: plantCodes.join(","),
    roleIds: roleIds.join(","),
  });

/** Edit one row: { id, plantCode, roleId, empCode, regBy } */
export const updateNewAccess = (access) => apiPutForm("new_login_access/update", access);

/** Replace a row's plants, roles and employee: { id, plantCodes: [1001, 1002], roleIds: [2, 4], empCode, regBy } */
export const updateNewAccessMultiple = ({ plantCodes, roleIds, ...rest }) =>
  apiPutForm("new_login_access/update_multiple", {
    ...rest,
    plantCodes: plantCodes.join(","),
    roleIds: roleIds.join(","),
  });

/** status: 1 = Active, 0 = Inactive */
export const setNewAccessStatus = (id, status) => apiPutForm("new_login_access/status", { id, status });

export const deleteNewAccess = (id) => apiPutForm("new_login_access/delete", { id });
