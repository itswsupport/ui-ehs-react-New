"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable from "@/components/ui/common/DataTable";
import PageTitle from "@/components/ui/common/PageTitle";
import { getCompanies } from "@/services/settingsService";

// Read-only list of the companies in db_all_master.company_mst (one row per company).
export default function CompanyMasterPage() {
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [emptyText, setEmptyText] = useState("Loading…");

  useEffect(() => {
    let active = true;
    getCompanies()
      .then((body) => {
        if (!active) return;
        setRows(
          (body?.response || []).map((c, i) => ({
            srNo: i + 1,
            companyName: c.companyName || "",
          }))
        );
        setEmptyText("No records to display");
      })
      .catch(() => {
        if (!active) return;
        setRows([]);
        setEmptyText("Could not load the list. Please try again.");
      });
    return () => {
      active = false;
    };
  }, []);

  const columns = useMemo(
    () => [
      { accessorKey: "srNo", header: "SR.NO", size: 80 },
      { accessorKey: "companyName", header: "COMPANY NAME", size: 300 },
    ],
    []
  );

  return (
    <div className="p-3 sm:p-6">
      <PageTitle
        title="COMPANY MASTER"
        titleClassName="text-[16px]"
        onBack={() => router.push("/setting")}
      />
      <DataTable
        title="Company Master"
        titleBgColor="#3482AE"
        exportInToolbar
        data={rows}
        columns={columns}
        renderEmptyRowsFallback={() => <p className="p-4 text-center text-gray-500">{emptyText}</p>}
      />
    </div>
  );
}
