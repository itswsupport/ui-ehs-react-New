"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable from "@/components/ui/common/DataTable";
import Label from "@/components/ui/common/Label";
import PageTitle from "@/components/ui/common/PageTitle";
import SearchableSelect from "@/components/ui/common/SearchableSelect";
import { getPlantMaster } from "@/services/settingsService";

const ALL = "ALL";

// Read-only list of the plants in db_all_master.plant_mst, filterable by company.
export default function PlantMasterPage() {
  const router = useRouter();
  const [plants, setPlants] = useState([]);
  const [company, setCompany] = useState(ALL);
  const [emptyText, setEmptyText] = useState("Loading…");

  useEffect(() => {
    let active = true;
    getPlantMaster()
      .then((body) => {
        if (!active) return;
        setPlants(body?.response || []);
        setEmptyText("No records to display");
      })
      .catch(() => {
        if (!active) return;
        setPlants([]);
        setEmptyText("Could not load the list. Please try again.");
      });
    return () => {
      active = false;
    };
  }, []);

  const companyOptions = useMemo(() => {
    const names = [...new Set(plants.map((p) => p.companyName).filter(Boolean))].sort();
    return [{ value: ALL, label: "All Companies" }, ...names.map((n) => ({ value: n, label: n }))];
  }, [plants]);

  const rows = useMemo(
    () =>
      plants
        .filter((p) => company === ALL || p.companyName === company)
        .map((p, i) => ({
          srNo: i + 1,
          companyName: p.companyName || "",
          plantCode: p.plantCode ?? "",
          plantName: p.plantName || "",
          city: p.plantCity || "",
          state: p.plantState || "",
        })),
    [plants, company]
  );

  const columns = useMemo(
    () => [
      { accessorKey: "srNo", header: "SR.NO", size: 80 },
      { accessorKey: "companyName", header: "COMPANY NAME", size: 240 },
      { accessorKey: "plantCode", header: "PLANT CODE", size: 120 },
      { accessorKey: "plantName", header: "PLANT NAME", size: 260 },
      { accessorKey: "city", header: "CITY", size: 180 },
      { accessorKey: "state", header: "STATE", size: 140 },
    ],
    []
  );

  return (
    <div className="p-3 sm:p-6">
      <PageTitle
        title="PLANT MASTER"
        titleClassName="text-[16px]"
        onBack={() => router.push("/setting")}
      />
      <div className="mb-4 w-full sm:w-80">
        <Label>Company</Label>
        <SearchableSelect
          value={company}
          onChange={(v) => setCompany(v || ALL)}
          options={companyOptions}
          placeholder="All Companies"
        />
      </div>
      <DataTable
        title="Plant Master"
        titleBgColor="#3482AE"
        exportInToolbar
        data={rows}
        columns={columns}
        renderEmptyRowsFallback={() => <p className="p-4 text-center text-gray-500">{emptyText}</p>}
      />
    </div>
  );
}
