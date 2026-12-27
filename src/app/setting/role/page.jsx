"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import DataTable from "@/components/ui/common/DataTable";
import FormDialog from "@/components/ui/common/FormDialog";
import PageTitle from "@/components/ui/common/PageTitle";
import StatusToggle from "@/components/ui/common/StatusToggle";
import { TextArea, TextInput } from "@/components/ui/common/form";
import {
  alertError,
  alertRequired,
  alertSuccess,
  alertWarning,
  confirmAction,
  confirmChanges,
} from "@/lib/alerts";
import {
  deleteNewRole,
  getAllNewRoles,
  saveNewRole,
  setNewRoleStatus,
  updateNewRole,
} from "@/services/settingsService";

// The work permit flow needs these, so the backend refuses to switch them off:
// 1 ADMIN (Settings would be locked), 4 APPROVER-1, 5 APPROVER-2 (they approve),
// 6 USER (nobody could raise a work permit).
const ALWAYS_ACTIVE = new Set([1, 4, 5, 6]);

// Ids 1-6 are the system roles the app's menus are built on: never deleted (the backend refuses too).
const isSystemRole = (id) => id >= 1 && id <= 6;

const toRow = (r, i) => ({
  id: r.id,
  srNo: i + 1,
  role: r.role || "",
  description: r.description || "",
  // 1 = active, 0 = inactive. Text form too, so search and the exports show it.
  status: r.status === 0 ? 0 : 1,
  statusText: r.status === 0 ? "Inactive" : "Active",
});

// Add (row = null) or Edit (row = the role clicked): name and description. Status stays
// with the toggle. Renaming a system role is safe: login sends roles 1-6 by a fixed key.
function RoleDialog({ row, onClose, onSaved }) {
  const [role, setRole] = useState(row?.role || "");
  const [description, setDescription] = useState(row?.description || "");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!role.trim()) return alertRequired("Please enter Role Name.");
    const name = role.trim();
    const text = description.trim();
    // Ask first; on Edit, list only what changed.
    let lines;
    if (row) {
      lines = [];
      if (name !== row.role) lines.push(`Role Name: ${row.role} → ${name}`);
      if (text !== row.description) lines.push(`Description: ${row.description || "-"} → ${text || "-"}`);
      if (!lines.length) return alertWarning("No Changes", "Nothing was changed in this role.");
    } else {
      lines = [`Role Name: ${name}`, `Description: ${text || "-"}`];
    }
    const question = row ? "Are you sure you want to save these changes?" : "Are you sure you want to add this role?";
    if (!(await confirmChanges(question, lines))) return;
    setSaving(true);
    try {
      const body = { role: role.trim(), description: description.trim() };
      const res = row ? await updateNewRole({ id: row.id, ...body }) : await saveNewRole(body);
      if (res?.status_code !== 200) throw new Error(res?.message);
      onSaved();
      alertSuccess("Success", res.message);
    } catch (e) {
      alertError(e?.response?.data?.message || e?.message);
      setSaving(false);
    }
  };

  return (
    <FormDialog title={row ? "Edit Role" : "Add Role"} busy={saving} onClose={onClose} onSubmit={submit}>
      <TextInput
        id="role-name"
        label="Role Name"
        required
        maxLength={50}
        value={role}
        onChange={(e) => setRole(e.target.value.toUpperCase())}
        placeholder="Enter Role Name"
      />
      <TextArea
        id="role-description"
        label="Description"
        rows={3}
        maxLength={255}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What this role can do"
      />
    </FormDialog>
  );
}

// Roles of db_ems.new_ehs_role: all of them, Active and Inactive.
export default function RoleMasterPage() {
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [emptyText, setEmptyText] = useState("Loading…");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(
    () =>
      getAllNewRoles()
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
    const toggleStatus = async (row) => {
      const next = row.status === 1 ? 0 : 1;
      if (next === 0 && ALWAYS_ACTIVE.has(row.id)) {
        return alertError(`${row.role} cannot be made Inactive: the work permit system needs it.`);
      }
      const note = next === 0 ? " Employees with this role lose its pages at their next login." : "";
      if (!(await confirmAction(`Make role ${row.role} ${next === 1 ? "Active" : "Inactive"}?${note}`, next === 1 ? "Activate" : "Deactivate")))
        return;
      setTogglingId(row.id);
      try {
        const res = await setNewRoleStatus(row.id, next);
        if (res?.status_code !== 200) throw new Error(res?.message);
        await load();
        alertSuccess("Success", res.message);
      } catch (e) {
        alertError(e?.response?.data?.message || e?.message);
      } finally {
        setTogglingId(null);
      }
    };
    // Delete = status -1 in new_ehs_role; the row then disappears from this list.
    const remove = async (row) => {
      if (!(await confirmAction(`Delete role ${row.role}? It will be removed from this list.`, "Delete"))) return;
      try {
        const res = await deleteNewRole(row.id);
        if (res?.status_code !== 200) throw new Error(res?.message);
        await load();
        alertSuccess("Success", res.message);
      } catch (e) {
        alertError(e?.response?.data?.message || e?.message);
      }
    };
    return [
      { accessorKey: "srNo", header: "SR.NO", size: 70 },
      { accessorKey: "role", header: "ROLE NAME", size: 200 },
      { accessorKey: "description", header: "DESCRIPTION", size: 380 },
      {
        accessorKey: "statusText",
        header: "STATUS",
        size: 130,
        Cell: ({ row }) => (
          <StatusToggle
            active={row.original.status === 1}
            busy={togglingId === row.original.id}
            locked={ALWAYS_ACTIVE.has(row.original.id) ? "Always Active: the work permit system needs this role" : ""}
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
        Cell: ({ row }) => (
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
            {isSystemRole(row.original.id) ? (
              <span title="System role: cannot be deleted (make it Inactive instead)" className="cursor-not-allowed text-gray-300">
                <Trash2 className="h-4 w-4" />
              </span>
            ) : (
              <button
                type="button"
                title="Delete"
                aria-label="Delete"
                className="text-[#dc3545] hover:opacity-70"
                onClick={() => remove(row.original)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ),
      },
    ];
  }, [load, togglingId]);

  return (
    <div className="p-3 sm:p-6">
      <PageTitle
        title="ROLE MASTER"
        titleClassName="text-[16px]"
        onBack={() => router.push("/setting")}
      />
      <DataTable
        title="Role Master"
        titleBgColor="#3482AE"
        titleActions={
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 rounded bg-white px-3 py-1 font-semibold text-[#3482AE] hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Add Role
          </button>
        }
        exportInToolbar
        data={rows}
        columns={columns}
        renderEmptyRowsFallback={() => <p className="p-4 text-center text-gray-500">{emptyText}</p>}
      />
      {adding ? (
        <RoleDialog
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            load();
          }}
        />
      ) : null}
      {editing ? (
        <RoleDialog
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
