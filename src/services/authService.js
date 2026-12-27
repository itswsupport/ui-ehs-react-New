import { apiGet } from "@/lib/api";

export const loginUser = (empCode, password) =>
  apiGet("login", { emp_code: empCode, emp_pass: password });

export const logoutUser = (empCode) => apiGet("logout", { global_emp_code: empCode });
