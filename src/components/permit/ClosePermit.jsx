"use client";

import { useState } from "react";
import FormDialog from "@/components/ui/common/FormDialog";
import Label from "@/components/ui/common/Label";
import {
  ActionButton,
  ButtonRow,
  EmptyRow,
  Field,
  PlainTable,
  Section,
  TD,
} from "@/components/ui/common/form";
import { alertError, alertSuccess } from "@/lib/alerts";
import { DAYS, EHS_ACTION, time12, todayISO } from "@/lib/permit";
import { closePermit, updateAttendance } from "@/services/permitService";
import { CommentAttachment, sendAttachment } from "./CommentAttachment";
import { PermitBody } from "./PermitPage";
import { AttendanceHead, AttendanceMark, WORKMEN_TITLE } from "./PermitSections";

// The backend may name the workman's fields in more than one way.
const toWorkman = (w) => ({
  id: w.id,
  name: w.workmenName || w.name || w.workmanName || "",
  insuranceNo: w.workmenInsuranceNo || w.insuranceNo || w.workmanInsuranceNo || "",
  days: DAYS.map((d) => (Number(w[`day${d}`]) === 1 ? 1 : 0)),
});

function AttendanceDialog({ workman, onClose, onSaved }) {
  const [days, setDays] = useState(workman.days);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    try {
      const res = await updateAttendance({ ...workman, days });
      if (res?.status_code !== 200)
        throw new Error(res?.message || "Could not update attendance.");
      onSaved();
    } catch (e) {
      alertError(e?.message);
      setSaving(false);
    }
  };

  return (
    <FormDialog title="Update Workmen Attendance" busy={saving} onClose={onClose} onSubmit={submit}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" value={workman.name} />
        <Field label="Insurance No." value={workman.insuranceNo} />
      </div>
      <div>
        <Label>Present / Absent</Label>
        <div className="flex flex-wrap gap-4">
          {days.map((present, i) => (
            <label key={DAYS[i]} className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                className="accent-[#3482AE]"
                checked={present === 1}
                onChange={() => setDays(days.map((d, j) => (j === i ? 1 - d : d)))}
              />
              Day {DAYS[i]}
            </label>
          ))}
        </div>
      </div>
    </FormDialog>
  );
}

/** An approved job being finished: mark attendance, comment, close. */
export default function ClosePermit({ id, permit, history, reload, goBack }) {
  const [editing, setEditing] = useState(null);
  const [comment, setComment] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const workmen = (permit.workMenModel || []).map(toWorkman);

  const attendanceSaved = async () => {
    setEditing(null);
    try {
      await reload();
    } catch {
      alertError("Attendance was saved, but the page could not be refreshed.");
    }
  };

  const submit = async () => {
    setSaving(true);
    try {
      const res = await closePermit({
        workPermitId: id,
        userComment: comment,
        status: EHS_ACTION.SUBMITTED,
        regDate: todayISO(),
        regTime: time12(),
      });
      if (res?.status_code !== 200) throw new Error(res?.message);
      await sendAttachment(id, file);
      await alertSuccess("Success", "User Work Permit Closed Successfully");
      goBack();
    } catch (e) {
      alertError(e?.message);
      setSaving(false);
    }
  };

  const attendance = (
    <Section title={WORKMEN_TITLE}>
      <PlainTable className="min-w-[700px] print:min-w-0" head={<AttendanceHead />}>
        {workmen.length ? (
          workmen.map((w, i) => (
            <tr key={w.id ?? i} className="border-b border-gray-200">
              <td className={TD}>{i + 1}</td>
              <td className={TD}>{w.name || "-"}</td>
              <td className={TD}>{w.insuranceNo || "-"}</td>
              {w.days.map((d, j) => (
                <td key={DAYS[j]} className="px-2 py-2 text-center">
                  <AttendanceMark present={d === 1} />
                </td>
              ))}
              <td className={TD}>
                <button type="button" className="badge-srno" onClick={() => setEditing(w)}>
                  Update
                </button>
              </td>
            </tr>
          ))
        ) : (
          <EmptyRow colSpan={DAYS.length + 4}>No workmen data</EmptyRow>
        )}
      </PlainTable>
    </Section>
  );

  return (
    <>
      <PermitBody
        permit={permit}
        history={history}
        workmen={attendance}
        declarationExtra={
          <CommentAttachment
            className="mt-4"
            placeholder="Enter comment"
            comment={comment}
            setComment={setComment}
            file={file}
            setFile={setFile}
            disabled={saving}
          />
        }
      />
      <ButtonRow>
        <ActionButton onClick={submit} disabled={saving}>
          {saving ? "Please wait..." : "Submit"}
        </ActionButton>
        <ActionButton variant="danger" onClick={goBack}>
          Cancel
        </ActionButton>
      </ButtonRow>
      {editing ? (
        <AttendanceDialog
          workman={editing}
          onClose={() => setEditing(null)}
          onSaved={attendanceSaved}
        />
      ) : null}
    </>
  );
}
