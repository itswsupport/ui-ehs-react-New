"use client";

import { Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { X } from "lucide-react";
import { ActionButton } from "./form";

/** Dialog with Submit and Cancel buttons, same shape as the TMS Admin dialogs. */
export default function FormDialog({ title, busy, onClose, onSubmit, children }) {
  const close = busy ? undefined : onClose;
  return (
    <Dialog
      open
      onClose={close}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: "14px", overflow: "hidden" } } }}
    >
      <DialogTitle
        component="div"
        className="flex items-center justify-between gap-2 font-bold text-[#3482AE]"
      >
        <h2 className="text-[16px]">{title}</h2>
        <button type="button" aria-label="Close" onClick={close} className="text-gray-500">
          <X className="h-5 w-5" />
        </button>
      </DialogTitle>
      <DialogContent dividers>
        <div className="space-y-4 py-1">{children}</div>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, justifyContent: "center", gap: 1.5 }}>
        <ActionButton onClick={onSubmit} disabled={busy}>
          {busy ? "Please wait..." : "Submit"}
        </ActionButton>
        <ActionButton variant="outline" onClick={close} disabled={busy}>
          Cancel
        </ActionButton>
      </DialogActions>
    </Dialog>
  );
}
