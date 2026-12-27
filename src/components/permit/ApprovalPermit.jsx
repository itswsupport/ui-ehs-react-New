"use client";

import { useState } from "react";
import { ActionButton, ButtonRow, Section } from "@/components/ui/common/form";
import { CARD_COLORS } from "@/config/colors";
import { alertError, alertRequired, alertSuccess } from "@/lib/alerts";
import { EHS_ACTION, time12, todayISO } from "@/lib/permit";
import { CommentAttachment, sendAttachment } from "./CommentAttachment";
import { PermitBody, PermitPage } from "./PermitPage";

const CHOICES = [
  { value: EHS_ACTION.APPROVED, label: "Approve", done: "Approved" },
  { value: EHS_ACTION.REJECTED, label: "Reject", done: "Rejected" },
];

function ActionPanel({ id, submitAction, goBack }) {
  const [action, setAction] = useState(EHS_ACTION.APPROVED);
  const [comment, setComment] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!comment.trim()) return alertRequired("Comment is required.");
    setSaving(true);
    try {
      const res = await submitAction({
        ehsId: id,
        ehsAction: action,
        ehsActionDate: todayISO(),
        ehsActionTime: time12(),
        ehsComment: comment,
      });
      if (res?.status_code !== 200) throw new Error(res?.message);
      await sendAttachment(id, file);
      const { done } = CHOICES.find((c) => c.value === action);
      await alertSuccess(done, `${done} Successfully`);
      goBack();
    } catch (e) {
      alertError(e?.message);
      setSaving(false);
    }
  };

  return (
    <>
      <Section title="Action" className="print:hidden">
        <div className="mb-4 flex gap-6">
          {CHOICES.map((c) => (
            <label key={c.value} className="flex cursor-pointer items-center gap-2 font-semibold">
              <input
                type="radio"
                name="action"
                className="accent-[#3482AE]"
                checked={action === c.value}
                onChange={() => setAction(c.value)}
              />
              {c.label}
            </label>
          ))}
        </div>
        <CommentAttachment
          required
          comment={comment}
          setComment={setComment}
          file={file}
          setFile={setFile}
          disabled={saving}
        />
      </Section>
      <ButtonRow>
        <ActionButton onClick={submit} disabled={saving}>
          {saving ? "Please wait..." : "Submit"}
        </ActionButton>
        <ActionButton variant="outline" onClick={() => window.print()}>
          Print
        </ActionButton>
        <ActionButton variant="danger" onClick={goBack}>
          Cancel
        </ActionButton>
      </ButtonRow>
    </>
  );
}

/** A permit waiting for this approver. submitAction is the service call for their level. */
export default function ApprovalPermit({ backTo, submitAction }) {
  return (
    <PermitPage backTo={backTo} color={CARD_COLORS.PENDING}>
      {({ id, permit, history, goBack }) => (
        <>
          <PermitBody permit={permit} history={history} />
          <ActionPanel id={id} submitAction={submitAction} goBack={goBack} />
        </>
      )}
    </PermitPage>
  );
}
