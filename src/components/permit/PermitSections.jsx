import { Check, Download, Eye, X } from "lucide-react";
import { EmptyRow, Field, PlainTable, Section, TD, TH } from "@/components/ui/common/form";
import { contractorOf, DAYS, EHS_ACTION, formatDate, plantOf } from "@/lib/permit";
import { alertError } from "@/lib/alerts";
import { downloadActionAttachment, viewActionAttachment } from "@/services/permitService";

// The bands of the work permit, in the order they are printed. Used by every view and form.

export const FIELD_GRID = "grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4";

export function DocumentSection() {
  return (
    <Section title="Document Details">
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Document Ref. No." value="REPL/EHS/F/11" />
        <Field label="Effective Date" value="01/04/2019" />
        <Field label="Revision No." value="01" />
        <Field label="Ref. No." value="REPL/EHS/P/06" />
        <Field label="Frequency" value="As required" />
      </div>
    </Section>
  );
}

export function WorkSection({ permit, status }) {
  const contractor = contractorOf(permit);
  return (
    <Section title="Work Details">
      <div className={FIELD_GRID}>
        <Field
          label="Start Date & Time"
          value={`${formatDate(permit.startDate)} ${permit.startTime || ""}`}
        />
        <Field label="Expected Date of Completion" value={formatDate(permit.complectionDate)} />
        <Field label="Plant Location" value={plantOf(permit)} />
        <Field label="Contractor Name" value={contractor.contractorName} />
        <Field label="Contractor Contact No" value={contractor.contactNo} />
        <Field label="Contractor Email ID" value={contractor.contractorEmail} />
        {status ? <Field label="Status" value={status} /> : null}
        <Field
          label="Nature of Work"
          value={permit.natureOfWork}
          className="sm:col-span-2"
        />
      </div>
    </Section>
  );
}

export function PrecautionSection({ permit }) {
  return (
    <Section title="Precautions & Protective Equipment">
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        <Field label="Additional Safety Precautions" value={permit.safetyPrecaution} />
        <Field label="Personal Protective Equipment" value={permit.proactiveEque} />
      </div>
    </Section>
  );
}

/* ---- fixed text of the form ------------------------------------------------------ */

function LetteredList({ items }) {
  return (
    <ol className="list-[upper-alpha] space-y-1 pl-5 text-gray-700">
      {items.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ol>
  );
}

const COMMON = [
  "All the concerned personnel have been instructed about the nature of work.",
  "Proper supervision has been provided.",
  "Area is cordoned off.",
];

const CHECKLIST_HEAD = ["Hot Work", "Electrical", "Working at Height", "Construction"];
const CHECKLIST = [
  [
    "Flammable materials are isolated",
    "Electrical supply is isolated/locked",
    "Proper access is being provided",
    "Crowbars are properly insulated",
  ],
  [
    "Cylinders are kept vertical",
    "Earthing is provided",
    "Ladder is checked for any defect",
    "Provision of adequate shoring",
  ],
  [
    "Flashback arrestor is provided",
    "Cautionary boards are displayed",
    "Ladder attendant is provided",
    "Electrical supervision for excavation",
  ],
  [
    "Fire extinguishers are provided",
    "Proper plug top is provided",
    "Safety belts & helmets are provided",
    "Confined space is free of any toxic gases",
  ],
  [
    "Cables are checked for any defect",
    "Circuit is checked as per diagram",
    "Proper anchoring arrangement for belts is provided",
    "Excavated earth is dumped 1.5 m away",
  ],
  [
    "Fuse rating of welding machine is checked",
    "Proper PPE is provided",
    "Proper stable platform is provided",
    "Scaffolding is stable & free of any defects",
  ],
];

export function ChecklistSection() {
  return (
    <Section title="Common to All">
      <LetteredList items={COMMON} />
      <PlainTable
        className="mt-4 min-w-[640px] print:min-w-0"
        head={
          <tr>
            {CHECKLIST_HEAD.map((h) => (
              <th key={h} className={TH}>
                {h}
              </th>
            ))}
          </tr>
        }
      >
        {CHECKLIST.map((row) => (
          <tr key={row[0]} className="border-b border-gray-200">
            {row.map((text) => (
              <td key={text} className={TD}>
                {text}
              </td>
            ))}
          </tr>
        ))}
      </PlainTable>
    </Section>
  );
}

const NOTES = [
  "The work permit shall be valid from sunrise to sunset only. After sunset, the work permit shall not be valid and no work shall be carried out.",
  "The security guard shall ensure that all work permit requirements are fulfilled. No permit shall be issued if any of the requirements is not fulfilled.",
  // Grammar only: the meaning ("shall not") is kept exactly as in the old app's text.
  "For normal working, Plant HR shall not approve the work permit; in exceptional cases, such as working after sunset or on weekly off days, the Plant Head shall approve it.",
  "PF & ESIC details of all workmen shall be ensured while issuing the work permit. The work permit shall not be issued if the PF & ESIC details of the workmen are not available.",
  "The work permit shall be displayed at the place of work until the work is completed.",
];

export function NotesSection() {
  return (
    <Section title="Note">
      <LetteredList items={NOTES} />
      <p className="mt-3 font-semibold text-gray-700">
        <span className="text-[#dc3545]">*</span> Initiator&apos;s copy - white, Security copy -
        pink, Safety officer&apos;s copy - green, Book copy - blue
      </p>
    </Section>
  );
}

/* ---- workmen --------------------------------------------------------------------- */

export const WORKMEN_TITLE = "Name of Workmen Carrying Out the Job";

/** Head of a workmen table that has the seven attendance days and an action column. */
export function AttendanceHead() {
  return (
    <>
      <tr>
        <th rowSpan={2} className={TH}>Sr.No</th>
        <th rowSpan={2} className={TH}>Name</th>
        <th rowSpan={2} className={TH}>Insurance No.</th>
        <th colSpan={DAYS.length} className="px-3 py-2 text-center font-semibold">
          Present / Absent
        </th>
        <th rowSpan={2} className={TH}>Action</th>
      </tr>
      <tr>
        {DAYS.map((d) => (
          <th key={d} className="px-2 py-1 text-center font-semibold">{d}</th>
        ))}
      </tr>
    </>
  );
}

/** present: true, false, or null for not marked. */
export function AttendanceMark({ present }) {
  if (present === null) return <span aria-label="Not marked">—</span>;
  return present ? (
    <Check aria-label="Present" className="mx-auto h-4 w-4 text-[#28a745]" strokeWidth={3} />
  ) : (
    <X aria-label="Absent" className="mx-auto h-4 w-4 text-[#dc3545]" strokeWidth={3} />
  );
}

export function WorkmenSection({ workmen }) {
  return (
    <Section title={WORKMEN_TITLE}>
      <PlainTable
        head={
          <tr>
            <th className={TH}>Sr.No</th>
            <th className={TH}>Name</th>
            <th className={TH}>Insurance No.</th>
          </tr>
        }
      >
        {workmen.length ? (
          workmen.map((w, i) => (
            <tr key={w.id ?? i} className="border-b border-gray-200">
              <td className={TD}>{i + 1}</td>
              <td className={TD}>{w.workmenName || "-"}</td>
              <td className={TD}>{w.workmenInsuranceNo || "-"}</td>
            </tr>
          ))
        ) : (
          <EmptyRow colSpan={3}>No workmen data</EmptyRow>
        )}
      </PlainTable>
    </Section>
  );
}

/* ---- declaration and history ----------------------------------------------------- */

/** signedOn: which date the signature line carries, "start" of work or "registered". */
export function DeclarationSection({ permit, signedOn = "start", children }) {
  const [date, time] =
    signedOn === "registered"
      ? [permit.regDate, permit.regTime]
      : [permit.startDate, permit.startTime];
  return (
    <Section title="Declaration by Contractor">
      <p className="text-gray-700">
        I/We <b>{contractorOf(permit).contractorName}</b> is aware of the nature of hazards
        associated and risks involved with the job.
      </p>
      <div className="mt-4 flex flex-wrap justify-between gap-2 text-gray-700">
        <b>Signature of Contractor</b>
        <span>
          <b>Date & Time :</b> {formatDate(date)} {time}
        </span>
      </div>
      {children}
    </Section>
  );
}

const REJECTED = { label: "Rejected", color: "bg-red-100 text-red-700" };
const ACTIONS = {
  [EHS_ACTION.PENDING]: { label: "Pending", color: "bg-yellow-100 text-yellow-800" },
  [EHS_ACTION.APPROVED]: { label: "Approved", color: "bg-green-100 text-green-800" },
  [EHS_ACTION.REJECTED]: REJECTED,
  [EHS_ACTION.REJECTED_ALT]: REJECTED,
  [EHS_ACTION.SUBMITTED]: { label: "Submitted", color: "bg-blue-100 text-blue-800" },
  [EHS_ACTION.RESUBMITTED]: { label: "Re-Submitted", color: "bg-blue-100 text-blue-800" },
};

/**
 * The file attached with a step's comment, as in the TMS action history: its name, an eye
 * (view in a new tab) and a download icon; a grey dash when there is none.
 */
function HistoryAttachment({ item }) {
  const fileName = item.attachmentName;
  if (!fileName) return <span className="text-gray-400">—</span>;
  const run = async (action, failText) => {
    try {
      await action();
    } catch (e) {
      alertError(e?.message || failText);
    }
  };
  return (
    <span className="inline-flex items-center gap-2">
      <span className="max-w-[180px] truncate text-gray-700" title={fileName}>
        {fileName}
      </span>
      <button
        type="button"
        onClick={() => run(() => viewActionAttachment(item.id), "Could not open the file.")}
        title="View in new tab"
        className="text-[#3482AE] hover:opacity-70 print:hidden"
      >
        <Eye className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => run(() => downloadActionAttachment(item.id, fileName), "Could not download the file.")}
        title="Download"
        className="text-[#3482AE] hover:opacity-70 print:hidden"
      >
        <Download className="h-4 w-4" />
      </button>
    </span>
  );
}

export function HistorySection({ history: allSteps }) {
  // A skipped level (no approver for the plant) stays in the database as a record but is not
  // shown: the history lists only the people who acted or are acting. Sr.No counts what is shown.
  const history = allSteps.filter((item) => item.ehsAction !== EHS_ACTION.SKIPPED);
  return (
    <Section title="Approval History">
      <PlainTable
        className="min-w-[640px] print:min-w-0"
        head={
          <tr>
            {["Sr.No", "Approver Name", "Approver Date/Time", "Comment", "Attachment", "Action"].map((h) => (
              <th key={h} className={TH}>
                {h}
              </th>
            ))}
          </tr>
        }
      >
        {history.length ? (
          history.map((item, i) => {
            const approver = item.ehsactionEmpCode;
            const action = ACTIONS[item.ehsAction];
            return (
              <tr key={item.id ?? i} className="border-b border-gray-200">
                <td className={TD}>{i + 1}</td>
                <td className={TD}>
                  {`${approver?.employeeFname || ""} ${approver?.employeeLname || ""}`.trim() || "-"}
                </td>
                <td className={TD}>
                  {item.ehsActionDate
                    ? `${formatDate(item.ehsActionDate)} / ${item.ehsActionTime || "-"}`
                    : "-"}
                </td>
                <td className={TD}>{item.ehsComment || "-"}</td>
                <td className={TD}>
                  <HistoryAttachment item={item} />
                </td>
                <td className={TD}>
                  {action ? (
                    <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${action.color}`}>
                      {action.label}
                    </span>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            );
          })
        ) : (
          <EmptyRow colSpan={6}>No history data</EmptyRow>
        )}
      </PlainTable>
    </Section>
  );
}
