// What may be attached next to a comment, and the helpers for a picked (not yet uploaded) file.
// Copied from TMS (uitms src/lib/attachmentRules.js and ticketService.js) so both apps behave
// the same, with one change: every type is capped at 10 MB here (no video / archive types).
// The backend checks the same list and size (ActionAttachmentService).

export const ALLOWED_EXT = ["png", "jpg", "jpeg", "pdf", "doc", "docx", "xls", "xlsx", "csv"];
export const ACCEPT_ATTR = ALLOWED_EXT.map((e) => `.${e}`).join(",");
export const MAX_FILE_MB = 10;

/** The hint printed under the file input. */
export const ATTACHMENT_HINT = `Allowed: ${ALLOWED_EXT.join(", ")} · Max ${MAX_FILE_MB} MB`;

/** null when the file is fine, otherwise { title, text } for a warning popup. */
export const checkPickedFile = (file) => {
  const ext = file?.name?.split(".").pop()?.toLowerCase() || "";
  if (!ALLOWED_EXT.includes(ext)) {
    return { title: "Invalid file type", text: `Allowed types: ${ALLOWED_EXT.join(", ")}` };
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    return { title: "File too large", text: `Maximum size is ${MAX_FILE_MB} MB.` };
  }
  return null;
};

/**
 * Shows a file in a tab that is ALREADY open (opened before any await, so the popup blocker
 * lets it through). pdf and images are shown; xls / doc / csv are saved, as the browser has no
 * viewer for them.
 */
export const showInNewTab = (blob, win) => {
  const url = URL.createObjectURL(blob);
  if (win) win.location.href = url;
  else window.open(url, "_blank", "noopener,noreferrer");
  // Keep the address alive long enough for the tab to load, then release it.
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

/** The eye beside a picked file: opens it in a new tab, straight from the local file. */
export const previewPickedFile = (file) => {
  if (!file) return;
  const win = window.open("", "_blank");
  try {
    showInNewTab(file, win);
  } catch (e) {
    if (win) win.close();
    throw e;
  }
};

/** The download icon beside a picked file: saves the local file, nothing is fetched. */
export const downloadPickedFile = (file) => {
  if (!file) return;
  saveBlob(file, file.name);
};

/** Saves a blob under the given name. */
export const saveBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName || "attachment";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
