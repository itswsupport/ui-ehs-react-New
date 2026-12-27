"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import DataTable from "@/components/ui/common/DataTable";
import FormDialog from "@/components/ui/common/FormDialog";
import Label from "@/components/ui/common/Label";
import PageTitle from "@/components/ui/common/PageTitle";
import MultiSearchableSelect from "@/components/ui/common/MultiSearchableSelect";
import SearchableSelect from "@/components/ui/common/SearchableSelect";
import StatusToggle from "@/components/ui/common/StatusToggle";
import { getEmpCode } from "@/config/storage";
import {
  alertError,
  alertRequired,
  alertSuccess,
  alertWarning,
  alertWarningList,
  confirmAction,
  confirmChanges,
  confirmDelete,
} from "@/lib/alerts";
import { employeeOptions } from "@/lib/permit";
import {
  deleteNewAccess,
  getEmployees,
  getNewAccessList,
  getNewRoles,
  getPlantMaster,
  saveNewAccessMultiple,
  setNewAccessStatus,
  updateNewAccessMultiple,
} from "@/services/settingsService";

// new_ehs_login_access.status. A deleted row stays in the table and is shown as Deleted.
const DELETED = -1;
const STATUS_TEXT = { 1: "Active", 0: "Inactive", [DELETED]: "Deleted" };

// Backend refusals the admin can fix, shown as a TMS warning (anything else, e.g. a server
// error, stays an error):
//   1001 EXISTING_ENTITY            the employee already has this role in another row
//   1004 INVALID_DATA               a field is missing or wrong, or Approver-1 + Approver-2 on one plant
//   1017 APPROVER_ALREADY_ASSIGNED  the plant already has an active Approver-1 / Approver-2
const WARNING_TITLES = { 1001: "Already Exists", 1004: "Please Check", 1017: "Already Assigned" };

/** A refused save or switch: a warning for the cases above, an error for anything else. */
const showProblem = (res) => {
  const title = WARNING_TITLES[res?.status_code];
  return title
    ? alertWarningList(title, String(res.message || "").split("\n"))
    : alertError(res?.message);
};

// "1001,1002" -> [1001, 1002]
const splitList = (csv) =>
  String(csv ?? "")
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((v) => v > 0);

// One row: plant_code "1001,1002" and role_id "1,2" as stored, role names "A, B". An employee may
// have several rows (one per role), because the role can differ from plant to plant.
const toRow = (item, i) => {
  const plantCodes = splitList(item.plantCode);
  const roleIds = splitList(item.roleId);
  const roleNames = String(item.role || "").split(", ");
  return {
    id: item.id,
    srNo: i + 1,
    company: item.companyName || "",
    plantCodes,
    plantText: plantCodes.join(", "),
    // The backend sends the names in the same order as the ids.
    roleChoices: roleIds.map((id, k) => ({ value: id, label: roleNames[k] || String(id) })),
    role: item.role || "",
    empCode: item.empCode ?? "",
    empName: item.empName || "",
    // 1 = Active, 0 = Inactive, -1 = Deleted. Text form too, so search and the exports show it.
    status: STATUS_TEXT[item.status] ? item.status : 1,
    statusText: STATUS_TEXT[item.status] || "Active",
  };
};

// Loads what both popups choose from: plants (with their company), roles, employees.
function useAccessChoices() {
  const [plants, setPlants] = useState([]);
  const [roles, setRoles] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([getPlantMaster(), getNewRoles(), getEmployees()])
      .then(([plant, role, emp]) => {
        if (!active) return;
        setPlants(plant?.response || []);
        setRoles((role?.response || []).map((r) => ({ value: r.id, label: r.role })));
        setEmployees(employeeOptions(emp?.response || []));
      })
      .catch(() => active && alertError("Could not load companies, plants, roles and employees."));
    return () => {
      active = false;
    };
  }, []);

  const companyOptions = useMemo(
    () =>
      [...new Set(plants.map((p) => p.companyName).filter(Boolean))]
        .sort()
        .map((name) => ({ value: name, label: name })),
    [plants]
  );

  return { plants, roles, employees, companyOptions };
}

/**
 * The lines of the "Are you sure?" popup. Add: everything that will be saved. Edit: only what
 * changed, e.g. "Plants added: 1002, 1006" / "Roles removed: VIEWER" ([] = nothing changed).
 */
function describeChanges({ row, plantCodes, roleIds, empCode, roleOptions, employees }) {
  const roleName = (id) => roleOptions.find((r) => String(r.value) === String(id))?.label || String(id);
  const employeeName = (code) => employees.find((e) => String(e.value) === String(code))?.label || String(code);
  const list = (values, name = String) => values.map(name).join(", ");

  if (!row) {
    return [
      `Employee: ${employeeName(empCode)}`,
      `Plants: ${list(plantCodes)}`,
      `Roles: ${list(roleIds, roleName)}`,
    ];
  }

  // What is in `next` but not in `before`, compared as text (codes come as numbers or strings).
  const added = (next, before) => next.filter((v) => !before.map(String).includes(String(v)));
  const oldRoles = row.roleChoices.map((r) => r.value);
  const lines = [];
  if (String(empCode) !== String(row.empCode))
    lines.push(`Employee: ${employeeName(row.empCode)} → ${employeeName(empCode)}`);
  const plantsIn = added(plantCodes, row.plantCodes);
  const plantsOut = added(row.plantCodes, plantCodes);
  const rolesIn = added(roleIds, oldRoles);
  const rolesOut = added(oldRoles, roleIds);
  if (plantsIn.length) lines.push(`Plants added: ${list(plantsIn)}`);
  if (plantsOut.length) lines.push(`Plants removed: ${list(plantsOut)}`);
  if (rolesIn.length) lines.push(`Roles added: ${list(rolesIn, roleName)}`);
  if (rolesOut.length) lines.push(`Roles removed: ${list(rolesOut, roleName)}`);
  return lines;
}

// Add (row = null) or Edit (row = the row clicked). Companies -> Plants (only those companies')
// -> Roles -> Employee; companies, plants and roles can each be one, several or all. Saved as
// one row: plant_code "1001,1002", role_id "1,2" (every role on every plant of the row; a
// different role on other plants = another row for the same employee). Edit starts with the row's
// plants and roles ticked, and replaces them with what is ticked on Submit.
function AccessDialog({ row, onClose, onSaved }) {
  const { plants, roles, employees, companyOptions } = useAccessChoices();
  // null = not touched yet: then the companies are those of the row's own plants (known once
  // the plant list has loaded). Unticking a plant does not untick its company.
  const [pickedCompanies, setPickedCompanies] = useState(row ? null : []);
  const [plantCodes, setPlantCodes] = useState(row ? row.plantCodes : []);
  const [roleIds, setRoleIds] = useState(row ? row.roleChoices.map((r) => r.value) : []);
  const [empCode, setEmpCode] = useState(row?.empCode ?? "");
  const [saving, setSaving] = useState(false);

  const companies = useMemo(() => {
    if (pickedCompanies) return pickedCompanies;
    const codes = new Set((row?.plantCodes || []).map(String));
    return [...new Set(plants.filter((p) => codes.has(String(p.plantCode))).map((p) => p.companyName))];
  }, [pickedCompanies, plants, row]);

  const plantOptions = useMemo(
    () =>
      plants
        .filter((p) => companies.includes(p.companyName))
        .map((p) => ({
          value: p.plantCode,
          label: `${p.plantCode} - ${p.plantName || ""}`,
          chip: String(p.plantCode),
        })),
    [plants, companies]
  );

  // The row's own roles stay choosable even if one was made Inactive in Role Master.
  const roleOptions = useMemo(() => {
    const missing = (row?.roleChoices || []).filter((own) => !roles.some((r) => String(r.value) === String(own.value)));
    return missing.length ? [...roles, ...missing] : roles;
  }, [roles, row]);

  // Untick a company and its plants go too.
  const pickCompanies = (next) => {
    setPickedCompanies(next);
    const allowed = new Set(plants.filter((p) => next.includes(p.companyName)).map((p) => String(p.plantCode)));
    setPlantCodes((codes) => codes.filter((c) => allowed.has(String(c))));
  };

  const submit = async () => {
    if (!companies.length) return alertRequired("Please select Company.");
    if (!plantCodes.length) return alertRequired("Please select Plant.");
    if (!roleIds.length) return alertRequired("Please select Role.");
    if (!empCode) return alertRequired("Please select Employee Name.");
    const lines = describeChanges({ row, plantCodes, roleIds, empCode, roleOptions, employees });
    if (row && !lines.length) return alertWarning("No Changes", "Nothing was changed in this Login Access.");
    const question = row
      ? "Are you sure you want to save these changes?"
      : "Are you sure you want to add this Login Access?";
    if (!(await confirmChanges(question, lines))) return;
    setSaving(true);
    try {
      const data = { plantCodes, roleIds, empCode, regBy: getEmpCode() || "" };
      const res = row ? await updateNewAccessMultiple({ id: row.id, ...data }) : await saveNewAccessMultiple(data);
      if (res?.status_code !== 200) {
        await showProblem(res);
        return setSaving(false);
      }
      onSaved();
      alertSuccess("Success", res.message);
    } catch (e) {
      alertError(e?.response?.data?.message || e?.message);
      setSaving(false);
    }
  };

  return (
    <FormDialog title={row ? "Edit Login Access" : "Add Login Access"} busy={saving} onClose={onClose} onSubmit={submit}>
      <div>
        <Label required>Company</Label>
        <MultiSearchableSelect
          value={companies}
          onChange={pickCompanies}
          options={companyOptions}
          placeholder="Select Company (one or more)"
          expandInFlow
        />
      </div>
      <div>
        <Label required>Plant</Label>
        <MultiSearchableSelect
          value={plantCodes}
          onChange={setPlantCodes}
          options={plantOptions}
          placeholder={companies.length ? "Select Plant (one or more)" : "Select Company first"}
          disabled={!companies.length}
          expandInFlow
        />
      </div>
      <div>
        <Label required>Role</Label>
        <MultiSearchableSelect
          value={roleIds}
          onChange={setRoleIds}
          options={roleOptions}
          placeholder="Select Role (one or more)"
          expandInFlow
        />
      </div>
      <div>
        <Label required>Employee Name</Label>
        <SearchableSelect
          value={empCode}
          onChange={setEmpCode}
          options={employees}
          placeholder="Select Employee Name"
          expandInFlow
        />
      </div>
    </FormDialog>
  );
}

export default function LoginAccessPage() {
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [emptyText, setEmptyText] = useState("Loading…");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(
    () =>
      getNewAccessList()
        .then((body) => {
          setRows((body?.response || []).map(toRow));
          setEmptyText("No records to display");
        })
        .catch(() => {
          setRows([]);
          setEmptyText("Could not load the list. Please try again.");
        }),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const columns = useMemo(() => {
    const remove = async (row) => {
      if (!(await confirmDelete(`Do you want to delete the Login Access of ${row.empName || row.empCode} (${row.role} on plants ${row.plantText})?`)))
        return;
      try {
        const res = await deleteNewAccess(row.id);
        if (res?.status_code !== 200) throw new Error(res?.message);
        load();
        alertSuccess("Deleted!", res.message || "Login Access Deleted Successfully");
      } catch (e) {
        alertError(e?.message || "Unable to delete the record.");
      }
    };
    const toggleStatus = async (row) => {
      const next = row.status === 1 ? 0 : 1;
      const who = `the Login Access of ${row.empName || row.empCode} (${row.role} on plants ${row.plantText})`;
      if (!(await confirmAction(`Make ${who} ${next === 1 ? "Active" : "Inactive"}?`, next === 1 ? "Activate" : "Deactivate")))
        return;
      setTogglingId(row.id);
      try {
        const res = await setNewAccessStatus(row.id, next);
        if (res?.status_code !== 200) {
          await showProblem(res);
          return;
        }
        await load();
        alertSuccess("Success", res.message);
      } catch (e) {
        alertError(e?.response?.data?.message || e?.message);
      } finally {
        setTogglingId(null);
      }
    };
    return [
      { accessorKey: "srNo", header: "SR.NO", size: 70 },
      { accessorKey: "company", header: "COMPANY", size: 220 },
      { accessorKey: "plantText", header: "PLANT CODE", size: 260 },
      { accessorKey: "role", header: "ROLE", size: 200 },
      { accessorKey: "empCode", header: "EMP CODE", size: 110 },
      { accessorKey: "empName", header: "EMP NAME", size: 200 },
      {
        accessorKey: "statusText",
        header: "STATUS",
        size: 130,
        Cell: ({ row }) =>
          row.original.status === DELETED ? (
            <span className="rounded bg-red-50 px-2 py-0.5 text-[12px] font-medium text-[#dc3545]">Deleted</span>
          ) : (
            <StatusToggle
              active={row.original.status === 1}
              busy={togglingId === row.original.id}
              onToggle={() => toggleStatus(row.original)}
            />
          ),
      },
      {
        id: "action",
        header: "ACTION",
        size: 100,
        enableSorting: false,
        enableColumnFilter: false,
        Cell: ({ row }) =>
          row.original.status === DELETED ? (
            <span className="text-[12px] text-gray-400">—</span>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                title="Edit"
                aria-label="Edit"
                className="text-[#3482AE] hover:opacity-70"
                onClick={() => setEditing(row.original)}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Delete"
                aria-label="Delete"
                className="text-[#dc3545] hover:opacity-70"
                onClick={() => remove(row.original)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ),
      },
    ];
  }, [load, togglingId]);

  return (
    <div className="p-3 sm:p-6">
      <PageTitle
        title="LOGIN ACCESS"
        titleClassName="text-[16px]"
        onBack={() => router.push("/setting")}
      />
      <DataTable
        title="Work Permit Access"
        titleBgColor="#3482AE"
        titleActions={
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 rounded bg-white px-3 py-1 font-semibold text-[#3482AE] hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Add Login Access
          </button>
        }
        exportInToolbar
        data={rows}
        columns={columns}
        renderEmptyRowsFallback={() => <p className="p-4 text-center text-gray-500">{emptyText}</p>}
      />
      {adding ? (
        <AccessDialog
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            load();
          }}
        />
      ) : null}
      {editing ? (
        <AccessDialog
          key={editing.id}
          row={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      ) : null}
    </div>
  );
}
