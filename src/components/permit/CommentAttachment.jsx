"use client";

import { useRef } from "react";
import { Download, Eye, X } from "lucide-react";
import { alertWarning, alertWarningList } from "@/lib/alerts";
import {
  ACCEPT_ATTR,
  ATTACHMENT_HINT,
  checkPickedFile,
  downloadPickedFile,
  MAX_FILE_MB,
  previewPickedFile,
} from "@/lib/attachments";
import { COMMENT_MAX } from "@/lib/permit";
import { uploadActionAttachment } from "@/services/permitService";

// The comment + attachment row, laid out exactly like the TMS Re-Open / Action panel
// (uitms src/components/ui/common/ReopenPanel.jsx), except that comment and attachment get half
// the width each (user's choice, 2026-12-27); both labels on the same line; the picked file shows in a light-blue chip with
// eye (view), download and cut (remove), and the allowed types are printed underneath.

const LABEL = "mb-1 block text-[12px] font-semibold uppercase text-[#3482AE]";

/** Comment (max 500 characters) and an optional attachment (max 10 MB); stacked on a phone. */
export function CommentAttachment({ comment, setComment, file, setFile, required, placeholder, disabled, className }) {
  const fileRef = useRef(null);

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return setFile(null);
    const problem = checkPickedFile(picked);
    if (problem) {
      alertWarning(problem.title, problem.text);
      e.target.value = "";
      return setFile(null);
    }
    setFile(picked);
  };

  // Clears the choice so another file can be picked (resets the native input too).
  const removeFile = () => {
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const viewFile = () => {
    try {
      previewPickedFile(file);
    } catch (e) {
      alertWarning("Preview failed", e?.message || "Could not open the file.");
    }
  };

  return (
    <div className={`grid grid-cols-1 items-start gap-6 md:grid-cols-2 ${className || ""}`}>
      <div>
        <label htmlFor="comment" className={LABEL}>
          Comment{required ? <span className="text-red-500"> *</span> : null}
        </label>
        <textarea
          id="comment"
          rows={3}
          maxLength={COMMENT_MAX}
          placeholder={placeholder || "Enter comment ..."}
          value={comment}
          onChange={(e) => setComment(e.target.value.slice(0, COMMENT_MAX))}
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-[#3482AE] focus:outline-none focus:ring-1 focus:ring-[#3482AE]"
        />
        <p className="mt-1 text-right text-[11px] text-gray-500">
          {comment.length}/{COMMENT_MAX} characters
        </p>
      </div>

      <div>
        <label htmlFor="attachment" className={LABEL}>
          Attachment (optional)
        </label>
        <input
          id="attachment"
          ref={fileRef}
          type="file"
          accept={ACCEPT_ATTR}
          onChange={handleFileChange}
          disabled={disabled}
          className="block w-full rounded border border-[#3482AE] px-3 py-1.5 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#3482AE] file:px-3 file:py-1 file:text-white disabled:opacity-50"
        />
        {file ? (
          <div className="mt-2 flex items-center gap-2 rounded border border-[#cbeefa] bg-[#e6f2ff] px-3 py-1.5 text-sm">
            <span className="flex-1 truncate text-gray-700" title={file.name}>
              {file.name}
            </span>
            <button type="button" onClick={viewFile} title="Open in new tab" className="shrink-0 text-[#3482AE] hover:text-[#2a6d8f]">
              <Eye className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => downloadPickedFile(file)} title="Download" className="shrink-0 text-[#3482AE] hover:text-[#2a6d8f]">
              <Download className="h-4 w-4" />
            </button>
            <button type="button" onClick={removeFile} disabled={disabled} title="Remove" className="shrink-0 text-red-500 hover:text-red-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}
        <p className="mt-1 text-[11px] text-gray-500">{ATTACHMENT_HINT}</p>
      </div>
    </div>
  );
}

/**
 * Sends the chosen file after the step itself was saved. The step stays saved if the upload
 * fails; the user is told so in a warning.
 */
export async function sendAttachment(workId, file) {
  if (!file) return;
  try {
    const res = await uploadActionAttachment(workId, file);
    if (res?.status_code !== 200) throw new Error(res?.message);
  } catch (e) {
    const reason = e?.response?.status === 413 ? `The file is larger than ${MAX_FILE_MB} MB.` : e?.message;
    await alertWarningList("Attachment Not Uploaded", [
      "Your action was saved, but the attachment could not be uploaded.",
      reason || "Please try again later.",
    ]);
  }
}
