"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Label from "@/components/ui/common/Label";
import SearchableSelect from "@/components/ui/common/SearchableSelect";
import {
  ActionButton,
  ButtonRow,
  EmptyRow,
  INPUT_CLASS,
  PlainTable,
  Section,
  TD,
  TextArea,
  TextInput,
} from "@/components/ui/common/form";
import { CARD_COLORS } from "@/config/colors";
import { getEmpCode } from "@/config/storage";
import {
  alertError,
  alertRequired,
  alertSuccess,
  alertWarningList,
  confirmDelete,
} from "@/lib/alerts";
import {
  contractorOf,
  DAYS,
  MAX_WORKMEN,
  time12,
  todayISO,
  toInputTime,
  toStoredTime,
} from "@/lib/permit";
import {
  getPlantApproverWarnings,
  getPlants,
  resubmitPermit,
  savePermit,
} from "@/services/permitService";
import { CommentAttachment, sendAttachment } from "./CommentAttachment";
import {
  AttendanceHead,
  AttendanceMark,
  ChecklistSection,
  DeclarationSection,
  DocumentSection,
  FIELD_GRID,
  HistorySection,
  NotesSection,
  WORKMEN_TITLE,
  WorkmenSection,
} from "./PermitSections";

/** Form state from a permit; all blank without one. Keys are the backend's own spelling. */
function toFields(permit = {}) {
  const contractor = contractorOf(permit);
  return {
    natureOfWork: permit.natureOfWork || "",
    plantId: "",
    startDate: permit.startDate || "",
    startTime: toInputTime(permit.startTime),
    complectionDate: permit.complectionDate || "",
    ContactNo: String(contractor.contactNo || ""),
    contractorName: contractor.contractorName || "",
    contractorEmail: contractor.contractorEmail || "",
    safetyPrecaution: permit.safetyPrecaution || "",
    ProactiveEque: permit.proactiveEque || "",
  };
}

/** What both forms send: the fields, plus who is sending them and when. */
const toPayload = (fields) => ({
  ...fields,
  startTime: toStoredTime(fields.startTime),
  regDate: todayISO(),
  regTime: time12(),
  regBy: getEmpCode() || "",
});

// Only the plants where the signed-in employee has the USER role (Settings > Login Access).
function usePlants() {
  const [plants, setPlants] = useState([]);
  useEffect(() => {
    let active = true;
    getPlants(getEmpCode())
      .then((body) => active && setPlants(body?.response || []))
      .catch(() => active && alertError("Could not load the plant list."));
    return () => {
      active = false;
    };
  }, []);
  return plants;
}

// Backend codes for a missing approver. 1018: neither Approver-1 nor Approver-2 is assigned for
// the plant (one missing is fine: that level is skipped). 1015 / 1016: an older backend.
const APPROVER_NOT_SET = [1015, 1016, 1018];

/** Shows a refused save: a missing approver as a warning, anything else as an error. */
function showSaveProblem(res, fallback) {
  if (APPROVER_NOT_SET.includes(res?.status_code))
    return alertWarningList("Approver Not Assigned", [res.message]);
  // 1020: no USER role in Login Access for that plant.
  if (res?.status_code === 1020)
    return alertWarningList("Plant Not Allowed", String(res.message || "").split("\n"));
  return alertError(res?.message || fallback);
}

/**
 * When a plant is picked: a warning popup if NO approver is assigned for it (the request could
 * not be sent), e.g. "No approver (Approver-1 or Approver-2) is assigned for plant 1001 (...).
 * Please raise a ticket for the same." One missing level gives no warning: it is skipped.
 */
function useApproverCheck(plantId) {
  useEffect(() => {
    if (!plantId) return undefined;
    let active = true;
    getPlantApproverWarnings(plantId)
      .then((body) => {
        const warnings = body?.response || [];
        if (active && warnings.length) alertWarningList("Approver Not Assigned", warnings);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [plantId]);
}

/** The editable bands, shared by the new and the re-submit form. */
function EditableSections({ fields, setField, plants, plantId }) {
  useApproverCheck(plantId);
  const bind = (name) => ({
    id: name,
    value: fields[name],
    onChange: (e) => setField(name, e.target.value),
  });

  return (
    <>
      <DocumentSection />
      <Section title="Work Details">
        <div className={FIELD_GRID}>
          <div>
            <Label htmlFor="startDate" required>
              Start Date & Time
            </Label>
            <div className="flex gap-2">
              <input type="date" className={INPUT_CLASS} {...bind("startDate")} />
              <input
                type="time"
                aria-label="Start time"
                className={INPUT_CLASS}
                {...bind("startTime")}
              />
            </div>
          </div>
          <TextInput
            type="date"
            label="Expected Date of Completion"
            required
            min={fields.startDate || undefined}
            {...bind("complectionDate")}
          />
          <div>
            <Label required>Select Plant Location</Label>
            <SearchableSelect
              value={plantId}
              onChange={(value) => setField("plantId", value)}
              placeholder="Select Plant Location"
              options={plants.map((p) => ({
                value: p.plantId,
                label: `${p.plantCode} ( ${p.plantName} )`,
              }))}
            />
          </div>
          <TextInput label="Contractor Name" required {...bind("contractorName")} />
          <TextInput
            label="Contractor Contact No"
            required
            inputMode="numeric"
            maxLength={10}
            placeholder="Enter 10-digit contact number"
            {...bind("ContactNo")}
            onChange={(e) => setField("ContactNo", e.target.value.replace(/\D/g, ""))}
          />
          <TextInput
            type="email"
            label="Contractor Email ID"
            required
            placeholder="Enter contractor email ID"
            {...bind("contractorEmail")}
          />
          <TextArea
            label="Nature of Work"
            required
            rows={1}
            maxLength={500}
            className="sm:col-span-2"
            {...bind("natureOfWork")}
          />
        </div>
      </Section>
      <ChecklistSection />
      <Section title="Precautions & Protective Equipment">
        <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <TextArea
            label="Additional Safety Precautions"
            required
            rows={3}
            {...bind("safetyPrecaution")}
          />
          <TextArea
            label="Personal Protective Equipment"
            required
            rows={3}
            {...bind("ProactiveEque")}
          />
        </div>
      </Section>
      <NotesSection />
    </>
  );
}

/* ---- new request ----------------------------------------------------------------- */

/** The first thing wrong with the form, or "" when it can be sent. */
function findProblem(f) {
  if (!f.startDate) return "Please enter Start Date.";
  if (!f.startTime) return "Please enter Start Time.";
  if (!f.complectionDate) return "Please enter Expected Date of Completion.";
  if (f.complectionDate < f.startDate)
    return "Expected Date of Completion cannot be before Start Date.";
  if (!f.plantId) return "Please select Plant Location.";
  if (!f.contractorName) return "Please enter Contractor Name.";
  if (!f.ContactNo) return "Please enter Contractor Contact Number.";
  if (f.ContactNo.length !== 10)
    return "Please enter a valid 10-digit Contractor Contact Number.";
  if (!/^[^@]+@[^@]+\.[^.@]{2,}$/.test(f.contractorEmail))
    return "Please enter a valid Contractor Email ID.";
  if (!f.natureOfWork) return "Please enter Nature of Work.";
  if (!f.safetyPrecaution) return "Please enter Additional Safety Precautions.";
  if (!f.ProactiveEque) return "Please enter Personal Protective Equipment.";
  return "";
}

// Clicking a day goes: not marked -> present -> absent -> not marked.
const NEXT_MARK = new Map([
  [null, true],
  [true, false],
  [false, null],
]);

let nextKey = 0;
const blankWorkman = () => ({
  key: ++nextKey,
  name: "",
  insuranceNo: "",
  days: DAYS.map(() => null),
});

function WorkmenEditor({ workmen, setWorkmen }) {
  const patch = (key, change) =>
    setWorkmen((rows) => rows.map((w) => (w.key === key ? { ...w, ...change } : w)));

  const add = () => {
    const row = blankWorkman();
    setWorkmen((rows) => [...rows, row]);
  };

  const remove = async (key) => {
    if (await confirmDelete("Are you sure you want to delete this workman row?"))
      setWorkmen((rows) => rows.filter((w) => w.key !== key));
  };

  return (
    <Section title={WORKMEN_TITLE}>
      <div className="mb-3 flex justify-end">
        <ActionButton
          onClick={add}
          disabled={workmen.length >= MAX_WORKMEN}
          className="flex items-center gap-1 px-3"
        >
          <Plus className="h-4 w-4" /> Add Workman
        </ActionButton>
      </div>
      <PlainTable className="min-w-[760px]" head={<AttendanceHead />}>
        {workmen.length ? (
          workmen.map((w, i) => (
            <tr key={w.key} className="border-b border-gray-200">
              <td className={TD}>{i + 1}</td>
              <td className={TD}>
                <input
                  aria-label={`Workman ${i + 1} name`}
                  className={INPUT_CLASS}
                  value={w.name}
                  onChange={(e) => patch(w.key, { name: e.target.value })}
                />
              </td>
              <td className={TD}>
                <input
                  aria-label={`Workman ${i + 1} insurance number`}
                  className={INPUT_CLASS}
                  value={w.insuranceNo}
                  onChange={(e) =>
                    patch(w.key, { insuranceNo: e.target.value.replace(/[^a-zA-Z0-9]/g, "") })
                  }
                />
              </td>
              {w.days.map((mark, d) => (
                <td key={DAYS[d]} className="text-center">
                  <button
                    type="button"
                    title={`Day ${DAYS[d]}`}
                    className="h-8 w-8 text-gray-400"
                    onClick={() =>
                      patch(w.key, {
                        days: w.days.map((m, j) => (j === d ? NEXT_MARK.get(m) : m)),
                      })
                    }
                  >
                    <AttendanceMark present={mark} />
                  </button>
                </td>
              ))}
              <td className={TD}>
                <button
                  type="button"
                  aria-label="Delete workman row"
                  title={workmen.length === 1 ? "At least one row is required" : "Delete row"}
                  disabled={workmen.length === 1}
                  onClick={() => remove(w.key)}
                  className="text-[#dc3545] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))
        ) : (
          <EmptyRow colSpan={DAYS.length + 4}>No workmen added</EmptyRow>
        )}
      </PlainTable>
    </Section>
  );
}

/** Shown inside the user dashboard, under the cards. */
export function NewPermitForm({ onDone }) {
  const plants = usePlants();
  const [fields, setFields] = useState(() => toFields());
  const [workmen, setWorkmen] = useState([]);
  const [saving, setSaving] = useState(false);

  // A new start date makes the chosen completion date meaningless.
  const setField = (name, value) =>
    setFields((f) => ({
      ...f,
      ...(name === "startDate" ? { complectionDate: "" } : null),
      [name]: value,
    }));

  const submit = async () => {
    const problem = findProblem(fields);
    if (problem) return alertRequired(problem);
    setSaving(true);
    try {
      const res = await savePermit({ ...toPayload(fields), workPermitStatus: 0 }, workmen);
      if (res?.status_code !== 200) {
        await showSaveProblem(res, "Error saving permit.");
        return setSaving(false);
      }
      await alertSuccess("Success", "Work Permit Saved Successfully");
      onDone();
    } catch (e) {
      alertError(e?.message);
      setSaving(false);
    }
  };

  return (
    <>
      <h3
        className="rounded-t-[3px] px-3 py-2 text-[12px] font-semibold uppercase text-white"
        style={{ backgroundColor: CARD_COLORS.NEW }}
      >
        Work Permit Form
      </h3>
      <div className="rounded-b border border-t-0 border-gray-200 bg-white shadow-sm">
        <EditableSections
          fields={fields}
          setField={setField}
          plants={plants}
          plantId={fields.plantId}
        />
        <WorkmenEditor workmen={workmen} setWorkmen={setWorkmen} />
        <ButtonRow>
          <ActionButton onClick={submit} disabled={saving}>
            {saving ? "Please wait..." : "Submit"}
          </ActionButton>
          <ActionButton variant="danger" onClick={onDone}>
            Cancel
          </ActionButton>
        </ButtonRow>
      </div>
    </>
  );
}

/* ---- rejected permit ------------------------------------------------------------- */

/** Correct a rejected permit and send it back for approval. */
export function ResubmitForm({ id, permit, history, goBack }) {
  const plants = usePlants();
  const [fields, setFields] = useState(() => toFields(permit));
  const [comment, setComment] = useState(permit.comment || "");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const setField = (name, value) => setFields((f) => ({ ...f, [name]: value }));

  // Until another plant is picked: the permit's own, found by any of the names it may carry.
  const info = permit.plant?.plantInfo;
  const ownPlant = info
    ? plants.find((p) =>
        [p.plantInfo, p.plantName, p.plantCode].some((v) => String(v) === String(info))
      )
    : null;
  const plantId = fields.plantId || ownPlant?.plantId || permit.plant?.plantId || "";

  const workmen = permit.workMenModel || [];

  const submit = async () => {
    setSaving(true);
    try {
      const res = await resubmitPermit(
        { id, ...toPayload(fields), plantId, comment },
        workmen.map((w) => ({ name: w.workmenName, insuranceNo: w.workmenInsuranceNo }))
      );
      if (res?.status_code !== 200) {
        await showSaveProblem(res, "Error while resubmitting.");
        return setSaving(false);
      }
      await sendAttachment(id, file);
      await alertSuccess("Re-Submitted", "Resubmitted Successfully");
      goBack();
    } catch (e) {
      alertError(e?.message);
      setSaving(false);
    }
  };

  return (
    <>
      <EditableSections fields={fields} setField={setField} plants={plants} plantId={plantId} />
      <WorkmenSection workmen={workmen} />
      <DeclarationSection permit={permit} />
      <HistorySection history={history} />
      <Section title="Re-Submit">
        <CommentAttachment
          comment={comment}
          setComment={setComment}
          file={file}
          setFile={setFile}
          disabled={saving}
        />
      </Section>
      <ButtonRow>
        <ActionButton onClick={submit} disabled={saving}>
          {saving ? "Please wait..." : "Re-Submit"}
        </ActionButton>
        <ActionButton variant="danger" onClick={goBack}>
          Cancel
        </ActionButton>
      </ButtonRow>
    </>
  );
}
