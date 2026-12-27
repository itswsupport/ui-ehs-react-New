import axios from "axios";
import { API_BASE_URL } from "@/config/api";

const api = axios.create({ baseURL: API_BASE_URL });

// Every helper resolves to the parsed { status_code, message, response } body.
export const apiGet = (endpoint, params) =>
  api.get(`/${endpoint}`, { params }).then((r) => r.data);

// The backend reads @RequestParam, so bodies go as x-www-form-urlencoded (axios sets the
// header itself for URLSearchParams). Accepts a plain object or a ready URLSearchParams.
const toForm = (data) =>
  data instanceof URLSearchParams
    ? data
    : new URLSearchParams(Object.entries(data).map(([k, v]) => [k, v ?? ""]));

export const apiPostForm = (endpoint, data) =>
  api.post(`/${endpoint}`, toForm(data)).then((r) => r.data);

export const apiPutForm = (endpoint, data) =>
  api.put(`/${endpoint}`, toForm(data)).then((r) => r.data);

/** POST as multipart/form-data (files); axios sets the boundary header itself for FormData. */
export const apiPostMultipart = (endpoint, data) => {
  const form = new FormData();
  Object.entries(data).forEach(([k, v]) => form.append(k, v ?? ""));
  return api.post(`/${endpoint}`, form).then((r) => r.data);
};

/** GET a file as a Blob (attachments). */
export const apiGetBlob = (endpoint, params) =>
  api.get(`/${endpoint}`, { params, responseType: "blob" }).then((r) => r.data);

/** POST with everything in the query string and no body. */
export const apiPostQuery = (endpoint, params) =>
  api.post(`/${endpoint}`, null, { params }).then((r) => r.data);
