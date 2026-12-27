"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable from "@/components/ui/common/DataTable";
import { contractorOf, employeeNameMap, encodeId, requesterName } from "@/lib/permit";
import { getEmployees } from "@/services/settingsService";

const TEXT_COLUMNS = [
  { accessorKey: "natureOfWork", header: "NATURE OF WORK", size: 200 },
  { accessorKey: "location", header: "LOCATION", size: 120 },
  { accessorKey: "contractor", header: "CONTRACTOR NAME", size: 180 },
  { accessorKey: "start", header: "START DATE & TIME", size: 170 },
  { accessorKey: "completion", header: "EXPECTED COMPLETION", size: 170 },
];

/**
 * One list of permits.
 *
 * approvals: the rows come from the approval queue, where the permit sits under
 *            workPermitModel and is identified by ehsId.
 * showEmployee: adds EMP NAME.
 */
export default function PermitList({ title, color, fetchList, viewPath, approvals, showEmployee }) {
  const router = useRouter();
  const [list, setList] = useState([]);
  const [names, setNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchList()
      .then((body) => active && setList(body?.response || []))
      .catch(() => active && setFailed(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [fetchList]);

  // Approval rows embed the user; the other lists carry only an employee code.
  const needsNames = showEmployee && !approvals;
  useEffect(() => {
    if (!needsNames) return undefined;
    let active = true;
    getEmployees()
      .then((body) => active && setNames(employeeNameMap(body?.response || [])))
      .catch(() => {}); // The list is still usable; the name column shows "-".
    return () => {
      active = false;
    };
  }, [needsNames]);

  // Flat text values, so search, sort and the exports all see what is on screen.
  const rows = useMemo(
    () =>
      list.map((row, i) => {
        const permit = (approvals ? row.workPermitModel : row) || {};
        return {
          id: approvals ? row.ehsId : row.id,
          srNo: i + 1,
          empName: requesterName(row, names),
          natureOfWork: permit.natureOfWork || "-",
          location: permit.plant?.plantCode || "-",
          contractor: contractorOf(permit).contractorName || "-",
          start: `${permit.startDate || ""} ${permit.startTime || ""}`.trim() || "-",
          completion: permit.complectionDate || "-",
        };
      }),
    [list, names, approvals]
  );

  const columns = useMemo(
    () => [
      { accessorKey: "srNo", header: "SR.NO", size: 80 },
      ...(showEmployee ? [{ accessorKey: "empName", header: "EMP NAME", size: 170 }] : []),
      ...TEXT_COLUMNS,
      {
        id: "action",
        header: "ACTION",
        size: 100,
        enableSorting: false,
        enableColumnFilter: false,
        Cell: ({ row }) => (
          <button
            type="button"
            className="badge-srno"
            onClick={() => router.push(`${viewPath}/${encodeId(row.original.id)}`)}
          >
            View
          </button>
        ),
      },
    ],
    [showEmployee, viewPath, router]
  );

  const emptyText = loading
    ? "Loading…"
    : failed
      ? "Could not load the list. Please try again."
      : "No records to display";

  return (
    <DataTable
      title={title}
      titleBgColor={color}
      exportInToolbar
      data={rows}
      columns={columns}
      renderEmptyRowsFallback={() => (
        <p className={`p-4 text-center ${failed ? "text-red-600" : "text-gray-500"}`}>{emptyText}</p>
      )}
    />
  );
}
