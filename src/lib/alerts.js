import Swal from "sweetalert2";

const BLUE = "#3482AE";

export const alertRequired = (text) =>
  Swal.fire({ title: "Required", text, icon: "warning", confirmButtonColor: BLUE });

export const alertError = (text) =>
  Swal.fire({
    title: "Error",
    text: text || "Something went wrong",
    icon: "error",
    confirmButtonColor: BLUE,
  });

export const alertWarning = (title, text) =>
  Swal.fire({ title, text, icon: "warning", confirmButtonColor: BLUE });

/**
 * The TMS alertBox (uitms src/app/Admin/page.jsx): icon, title and plain text, the text's
 * newlines kept and left-aligned. Plain text, never html: plant names come from the database.
 */
const alertBox = (icon, title, text) =>
  Swal.fire({
    icon,
    title,
    text,
    didOpen: () => {
      const body = Swal.getHtmlContainer();
      if (!body) return;
      body.style.whiteSpace = "pre-line";
      body.style.textAlign = "left";
    },
  });

/** A warning with one message per paragraph, in the TMS alertBox style. */
export const alertWarningList = (title, lines) => alertBox("warning", title, lines.join("\n\n"));

/** Closes itself, like the old success box, so callers can await it and move on. */
export const alertSuccess = (title, text) =>
  Swal.fire({
    title,
    text,
    icon: "success",
    timer: 2500,
    timerProgressBar: true,
    confirmButtonColor: BLUE,
  });

/** A yes / no question; resolves true when confirmed. */
export const confirmAction = async (text, confirmButtonText = "Yes") => {
  const res = await Swal.fire({
    title: "Are you sure?",
    text,
    icon: "question",
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: "Cancel",
    confirmButtonColor: BLUE,
    cancelButtonColor: "#6c757d",
  });
  return res.isConfirmed;
};

/**
 * "Are you sure you want to save these changes?" with the changes listed one per line
 * (plain text, newlines kept). Resolves true on "Yes, Save".
 */
export const confirmChanges = async (title, lines, confirmButtonText = "Yes, Save") => {
  const res = await Swal.fire({
    title,
    text: lines.join("\n"),
    icon: "question",
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: "Cancel",
    confirmButtonColor: BLUE,
    cancelButtonColor: "#6c757d",
    didOpen: () => {
      const body = Swal.getHtmlContainer();
      if (!body) return;
      body.style.whiteSpace = "pre-line";
      body.style.textAlign = "left";
    },
  });
  return res.isConfirmed;
};

export const confirmDelete = async (text) => {
  const res = await Swal.fire({
    title: "Are you sure?",
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#dc3545",
    cancelButtonColor: BLUE,
  });
  return res.isConfirmed;
};
