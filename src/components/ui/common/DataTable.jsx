"use client";

import { useMemo, useReducer, useState } from "react";
import {
  MaterialReactTable,
  MRT_ToggleGlobalFilterButton,
  MRT_ToggleFiltersButton,
  MRT_ToggleFullScreenButton,
} from "material-react-table";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  TextField,
  InputAdornment,
  Checkbox,
  Divider,
  Box,
  Button,
} from "@mui/material";
import DensityLargeIcon from "@mui/icons-material/DensityLarge";
import DensityMediumIcon from "@mui/icons-material/DensityMedium";
import DensitySmallIcon from "@mui/icons-material/DensitySmall";
import CheckIcon from "@mui/icons-material/Check";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import SearchIcon from "@mui/icons-material/Search";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import GridOnIcon from "@mui/icons-material/GridOn";
import PrintIcon from "@mui/icons-material/Print";
import * as XLSX from "xlsx-js-style";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import FontOverride from "../FontOverride";

const FONT = "Exo, Arial, sans-serif";

// The three density options shown in the toolbar menu. MRT's internal density
// values are "comfortable" | "compact" | "spacious"; we surface "spacious" as
// the "Standard" label so the user picks from Comfortable / Compact / Standard.
const DENSITY_OPTIONS = [
  { value: "comfortable", label: "Comfortable", Icon: DensityLargeIcon },
  { value: "standard", label: "Standard", Icon: DensityMediumIcon },
  { value: "compact", label: "Compact", Icon: DensitySmallIcon },
];

// Custom density control: a button that opens a menu listing all three
// densities and applies the one clicked (instead of MRT's default cycle-on-click).
function DensityMenuButton({ table }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const current = table.getState().density; // "comfortable" | "compact" | "spacious"

  const choose = (value) => {
    table.setDensity(value === "standard" ? "spacious" : value);
    setAnchorEl(null);
  };

  return (
    <>
      <Tooltip title="Density">
        <IconButton aria-label="Density" onClick={(e) => setAnchorEl(e.currentTarget)}>
          <DensityMediumIcon />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
        {DENSITY_OPTIONS.map(({ value, label, Icon }) => {
          const mrtValue = value === "standard" ? "spacious" : value;
          return (
            <MenuItem key={value} selected={current === mrtValue} onClick={() => choose(value)}>
              <ListItemIcon>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText>{label}</ListItemText>
              {current === mrtValue ? <CheckIcon fontSize="small" /> : null}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}

// Turn a column's header into readable text for the list + search matching.
function columnLabel(column) {
  const header = column.columnDef?.header;
  if (typeof header === "string") return header;
  return column.id;
}

// ---- Export helpers (PDF / Excel / Print) --------------------------------
// Which columns are exportable: those with an accessorKey and a plain-text
// header. Cells rendered as JSX (badges, buttons) fall back to the raw value.
function exportableColumns(columns) {
  return columns
    .filter((c) => c.accessorKey && typeof c.header === "string")
    .map((c) => ({ key: c.accessorKey, header: c.header, exportValue: c.exportValue }));
}

function cellText(row, col) {
  // A column may supply exportValue(row) to export a human-readable label
  // (e.g. a status/priority CODE -> "Pending" / "High") instead of the raw value
  // — the on-screen Cell renderer isn't used for exports, so this is how labels
  // reach the PDF / Excel / Print output.
  if (typeof col.exportValue === "function") {
    const v = col.exportValue(row);
    return v === null || v === undefined ? "" : String(v);
  }
  const v = row?.[col.key];
  if (v === null || v === undefined || typeof v === "object") return "";
  return String(v);
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Custom Show/Hide Columns control: a search box on top and a checkbox per
// column (instead of MRT's default toggle switches). Typing filters the list.
function ColumnsMenuButton({ table }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [query, setQuery] = useState("");
  const open = Boolean(anchorEl);

  /**
   * Re-read the ticks after a toggle.
   *
   * Each row's tick is `column.getIsVisible()`, read while this menu renders. The column
   * disappeared from the grid the moment it was clicked, but this open menu was not asked to
   * render again, so it went on showing the answer it had read when it opened — the ticket-id
   * column gone from the table and its box still ticked.
   *
   * A state update of our own is what forces the second read. It carries no value; bumping it
   * is the whole point. Visibility itself stays where it belongs, in the table — duplicating
   * it here would be a second copy to keep in step, and the column header's own "hide" action
   * would silently disagree with it.
   */
  const [, rerenderTicks] = useReducer((n) => n + 1, 0);

  const columns = table.getAllLeafColumns().filter((c) => c.getCanHide());
  const q = query.trim().toLowerCase();
  const visibleColumns = q
    ? columns.filter((c) => columnLabel(c).toLowerCase().includes(q))
    : columns;

  const close = () => {
    setAnchorEl(null);
    setQuery("");
  };

  return (
    <>
      <Tooltip title="Show/Hide columns">
        <IconButton aria-label="Show/Hide columns" onClick={(e) => setAnchorEl(e.currentTarget)}>
          <ViewColumnIcon />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={close}
        slotProps={{ paper: { sx: { maxHeight: 360, width: 260 } } }}
      >
        <Box sx={{ px: 1.5, pt: 1, pb: 0.5 }}>
          <TextField
            autoFocus
            fullWidth
            size="small"
            placeholder="Search columns"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            sx={{ "& .MuiInputBase-input": { fontFamily: FONT, fontSize: "12px" } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>
        <Divider />
        {visibleColumns.length === 0 ? (
          <MenuItem disabled sx={{ fontFamily: FONT, fontSize: "12px" }}>
            No columns found
          </MenuItem>
        ) : (
          visibleColumns.map((column) => (
            <MenuItem
              key={column.id}
              dense
              onClick={() => {
                column.toggleVisibility(!column.getIsVisible());
                rerenderTicks();
              }}
            >
              {/* TICKED = the column is ON SCREEN. Untick it and the column goes away.
                  This read backwards — checked={!getIsVisible()} — so a table showing all
                  seven of its columns opened a menu of seven EMPTY boxes, which says the
                  opposite of what the grid behind it is doing. The toggling always worked;
                  it was the tick that described it wrongly. A checklist means "these are
                  the ones you have", everywhere else in the app and everywhere else at
                  all, so it means that here too. */}
              <Checkbox
                size="small"
                edge="start"
                checked={column.getIsVisible()}
                tabIndex={-1}
                disableRipple
              />
              <ListItemText
                slotProps={{ primary: { sx: { fontFamily: FONT, fontSize: "12px" } } }}
              >
                {columnLabel(column)}
              </ListItemText>
            </MenuItem>
          ))
        )}
      </Menu>
    </>
  );
}

// Exo font theme for MaterialReactTable (merged in from MaterialTableTheme).
const exoTheme = createTheme({
  typography: { fontFamily: "Exo", fontSize: 12 },
  components: {
    MuiTableCell: {
      styleOverrides: {
        // NOTE: no fixed `padding` here — that would override MRT's density
        // spacing and make the density toggle (compact/standard/comfortable) do nothing.
        root: { fontFamily: "Exo", fontSize: "12px" },
        head: { fontFamily: "Exo", fontSize: "12px", fontWeight: 400, backgroundColor: "#3482AE", color: "#fff" },
        body: { fontFamily: "Exo", fontSize: "12px" },
      },
    },
    MuiTable: { styleOverrides: { root: { fontFamily: "Exo" } } },
    MuiTablePagination: {
      styleOverrides: {
        root: { fontFamily: "Exo", fontSize: "12px" },
        toolbar: { fontFamily: "Exo", fontSize: "12px" },
        selectLabel: { fontFamily: "Exo", fontSize: "12px" },
        displayedRows: { fontFamily: "Exo", fontSize: "12px" },
        select: { fontFamily: "Exo", fontSize: "12px" },
        actions: { fontFamily: "Exo" },
      },
    },
    MuiTypography: { styleOverrides: { root: { fontFamily: "Exo" } } },
    MuiButton: { styleOverrides: { root: { fontFamily: "Exo", fontSize: "12px", textTransform: "none" } } },
    MuiInputBase: {
      styleOverrides: {
        root: { fontFamily: "Exo", fontSize: "12px" },
        input: { fontFamily: "Exo", fontSize: "12px" },
      },
    },
    MuiMenuItem: { styleOverrides: { root: { fontFamily: "Exo", fontSize: "12px" } } },
    MuiChip: { styleOverrides: { label: { fontFamily: "Exo", fontSize: "12px" } } },
    MuiTooltip: { styleOverrides: { tooltip: { fontFamily: "Exo", fontSize: "12px" } } },
  },
  palette: { primary: { main: "#3482AE" }, secondary: { main: "#5DADE2" } },
});

// Shared list table on material-react-table — styled and configured exactly like
// the Payroll project (light-gray header, Exo font, full right-side toolbar:
// search, filter, columns, density, fullscreen + column sort/actions).
// Pass MRT `columns` ({ accessorKey, header, size, Cell }) and `data`.
export default function DataTable({
  data = [],
  columns = [],
  loading = false,
  title,
  titleBgColor,
  // Rendered at the right edge of the title bar, opposite the title.
  titleActions = null,
  filters = null,
  exportInToolbar = false,
  pageSize = 10,
  enablePagination = true,
  enableExport = true,
  ...rest
}) {
  const exportCols = exportableColumns(columns);
  const fileBase = (title || "export").replace(/\s+/g, "_");
  const showExport = enableExport && exportCols.length > 0;

  // Search / column-filter / sort must work on the value the user SEES. Columns that
  // render a coded value (priority/status) via a Cell keep the raw code as their value,
  // so filtering "High" or "Pending" matches nothing. For any column that supplies a
  // label formatter (exportValue), use that label as the row accessor here — the Cell
  // still renders the badge, and exports still use the original columns (exportCols).
  const tableColumns = useMemo(
    () =>
      columns.map((c) =>
        typeof c.exportValue === "function" && c.accessorKey
          ? { ...c, id: c.accessorKey, accessorKey: undefined, accessorFn: (row) => c.exportValue(row) }
          : c
      ),
    [columns]
  );

  // The order the columns are DECLARED in, handed to the table explicitly.
  //
  // Without it the table keeps its own column order in internal state, worked out on first
  // render. Rename a column's accessorKey — or add one — and the table treats it as a new
  // column and appends it to the END, however the array is written. That is how AUTHORITY
  // LEVEL ended up after ACTION on the Reporting Level master.
  //
  // Safe to state as the complete order because no table here turns on row selection, row
  // actions or expanding, so there are no built-in display columns to leave out.
  const columnOrder = useMemo(
    () => tableColumns.map((c) => c.id ?? c.accessorKey).filter(Boolean),
    [tableColumns]
  );

  // PDF — landscape table, downloaded as <title>.pdf
  const handlePdf = () => {
    const doc = new jsPDF({ orientation: "landscape" });
    if (title) doc.text(title, 14, 14);
    autoTable(doc, {
      startY: title ? 20 : 14,
      head: [exportCols.map((c) => c.header)],
      body: data.map((row) => exportCols.map((c) => cellText(row, c))),
      styles: { fontSize: 8, font: "helvetica" },
      headStyles: { fillColor: [52, 130, 174], textColor: 255 },
    });
    doc.save(`${fileBase}.pdf`);
  };

  // Excel — one worksheet, downloaded as <title>.xlsx
  const handleExcel = () => {
    const aoa = [
      exportCols.map((c) => c.header),
      ...data.map((row) => exportCols.map((c) => cellText(row, c))),
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, `${fileBase}.xlsx`);
  };

  // Print — opens a printable window and triggers the browser print dialog.
  const handlePrint = () => {
    const headHtml = exportCols.map((c) => `<th>${escapeHtml(c.header)}</th>`).join("");
    const bodyHtml = data
      .map(
        (row) =>
          `<tr>${exportCols.map((c) => `<td>${escapeHtml(cellText(row, c))}</td>`).join("")}</tr>`
      )
      .join("");
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>${escapeHtml(title || "Print")}</title>
      <style>
        body{font-family:Arial,sans-serif;font-size:12px;padding:16px;}
        h3{margin:0 0 12px;}
        table{border-collapse:collapse;width:100%;}
        th,td{border:1px solid #ccc;padding:6px 8px;text-align:left;font-size:12px;}
        th{background:#3482AE;color:#fff;}
      </style></head><body onload="window.print()">
      ${title ? `<h3>${escapeHtml(title)}</h3>` : ""}
      <table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
      </body></html>`);
    w.document.close();
  };

  // The PDF / Excel / Print buttons. Rendered either as a row under the title
  // (default) or, when exportInToolbar is set, on the LEFT of the table's top
  // toolbar (same row as the search box) via renderTopToolbarCustomActions.
  // flex-nowrap: the three belong together as one control, so they stay on one line rather
  // than letting Print drop away from the other two. Paired with overflow-x-auto so a very
  // narrow screen scrolls this strip instead of pushing the toolbar wider than the page —
  // at 12px with icons the three come to roughly 260px, so on a 375px phone they fit and it
  // never scrolls; it is there for the smaller ones.
  const exportButtons = (
    <div className="flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto">
      <Button
        size="small"
        variant="contained"
        disableElevation
        disableRipple
        startIcon={<PictureAsPdfIcon />}
        onClick={handlePdf}
        sx={{ backgroundColor: "#3482AE", color: "#fff", fontSize: "12px", boxShadow: "none", "&:hover": { backgroundColor: "#3482AE", boxShadow: "none" } }}
      >
        PDF
      </Button>
      <Button
        size="small"
        variant="contained"
        disableElevation
        disableRipple
        startIcon={<GridOnIcon />}
        onClick={handleExcel}
        sx={{ backgroundColor: "#3482AE", color: "#fff", fontSize: "12px", boxShadow: "none", "&:hover": { backgroundColor: "#3482AE", boxShadow: "none" } }}
      >
        Excel
      </Button>
      <Button
        size="small"
        variant="contained"
        disableElevation
        disableRipple
        startIcon={<PrintIcon />}
        onClick={handlePrint}
        sx={{ backgroundColor: "#3482AE", color: "#fff", fontSize: "12px", boxShadow: "none", "&:hover": { backgroundColor: "#3482AE", boxShadow: "none" } }}
      >
        Print
      </Button>
    </div>
  );

  return (
    <div className="mt-4">
      {title ? (
        titleBgColor ? (
          // Colored title bar — takes the active card's color. Same text as the sidebar
          // menu: Exo 12px, white, normal weight (not bold).
          // titleActions (e.g. the Admin masters' ADD button) sit at its right edge.
          <div
            className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-[3px] px-3 py-2"
            style={{ backgroundColor: titleBgColor }}
          >
            <h3 className="font-normal uppercase text-white" style={{ fontSize: "12px" }}>
              {title}
            </h3>
            {titleActions}
          </div>
        ) : (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
            {titleActions}
          </div>
        )
      ) : null}
      {showExport && !exportInToolbar ? <div className="mb-2">{exportButtons}</div> : null}
      {/* With exportInToolbar the filters ride in the toolbar row next to the export
          buttons instead of sitting in their own block above the table. */}
      {filters && !exportInToolbar ? <div className="mb-2">{filters}</div> : null}
      <ThemeProvider theme={exoTheme}>
        <FontOverride />
        {/*
          The table scrolls sideways INSIDE this box; the page never does.

          Every list screen — Ticket All/Pending/Closed/Overdue, the four Support queues,
          Reporting Level Master — renders eight or nine columns through here. On a phone that
          is far wider than the viewport, and with nothing bounding it the whole document grew
          to the table's width: the header, the sidebar and every other page then scrolled left
          with it, which is the single worst thing the app does on a small screen.

          `min-w-0` is the half that is easy to miss. This sits inside flex containers, and a
          flex item's default `min-width:auto` refuses to shrink below its content — so
          `overflow-x-auto` alone would still be stretched wide by the table and never scroll.
          The pair is what actually confines it.
        */}
        <div className="w-full min-w-0 overflow-x-auto" style={{ fontFamily: FONT }}>
          <MaterialReactTable
            columns={tableColumns}
            data={data}
            enableSorting
            enableColumnFilters
            enableGlobalFilter
            enableColumnActions
            enableHiding
            enableDensityToggle
            enableFullScreenToggle
            enablePagination={enablePagination}
            renderTopToolbarCustomActions={
              showExport && exportInToolbar
                ? () => (
                    // One row from sm up: PDF / Excel / Print, then the date filters, then
                    // Reset — unchanged.
                    //
                    // On a phone it becomes two stacked full-width rows: the three export
                    // buttons together, then the filters under them. Previously all of it was
                    // one wrapping row, so the buttons were split by whatever happened to fit —
                    // PDF and Excel on one line and Print stranded on the next.
                    <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                      {exportButtons}
                      {filters}
                    </div>
                  )
                : undefined
            }
            // Phone layout of the toolbar: the icon cluster ABOVE, the export buttons below.
            //
            // column-reverse rather than a reordering of the children, because the two halves
            // are rendered by different MRT props — custom actions first, internal actions last
            // — and neither can be moved past the other from out here. Reversing the axis puts
            // the internal actions, which are the last child, on top.
            //
            // A raw media query, not the MUI `sm` breakpoint: MUI's sm is 600px and Tailwind's
            // is 640px, and every class in this file is Tailwind's. Mixing the two would leave
            // a 40px band where the toolbar had flipped but the buttons inside it had not.
            muiTopToolbarProps={{
              sx: {
                "@media (max-width: 639px)": {
                  flexDirection: "column-reverse",
                  alignItems: "stretch",
                  gap: "0.5rem",
                },
              },
            }}
            renderToolbarInternalActions={({ table }) => (
              // Wrapped rather than returned bare, so this cluster can be aligned once the
              // toolbar above turns it into a full-width row of its own. Without it the icons
              // would jump from the right edge, where they sit on every desktop screen, to the
              // left — a different toolbar depending on the device, for no reason.
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  "@media (max-width: 639px)": { width: "100%", justifyContent: "flex-end" },
                }}
              >
                <MRT_ToggleGlobalFilterButton table={table} />
                <MRT_ToggleFiltersButton table={table} />
                <ColumnsMenuButton table={table} />
                <DensityMenuButton table={table} />
                <MRT_ToggleFullScreenButton table={table} />
              </Box>
            )}
            initialState={{
              density: "compact",
              pagination: { pageSize, pageIndex: 0 },
            }}
            // Controlled, not initial: initialState is read once, so a table whose columns
            // change while it stays mounted — the dashboards swap date columns per tab —
            // would drift back to the appended order.
            state={{ columnOrder }}
            muiTablePaperProps={{ elevation: 0 }}
            muiTableProps={{
              sx: { fontFamily: FONT, "& .MuiTableCell-root": { fontFamily: FONT } },
            }}
            muiTableHeadCellProps={{
              sx: {
                fontFamily: FONT,
                // Same text as the sidebar menu: 12px, white, normal weight (not bold).
                fontWeight: 400,
                fontSize: "12px",
                // Brand header row: solid #3482AE background with white text/icons
                // so the column labels, sort arrows and action dots stay readable.
                backgroundColor: "#3482AE",
                color: "#fff",
                // MRT gives header cells vertical-align: top AND uneven padding
                // (pt 0.25rem / pb 0.4rem), so labels sit off-center. Force equal
                // top/bottom padding and center the content so the label is exactly
                // in the middle of the header row.
                verticalAlign: "middle",
                paddingTop: "10px !important",
                paddingBottom: "10px !important",
                "& .Mui-TableHeadCell-Content": { alignItems: "center", height: "100%" },
                "& .Mui-TableHeadCell-Content-Labels": { alignItems: "center" },
                "& .Mui-TableHeadCell-Content-Wrapper": { color: "#fff", fontWeight: 400 },
                "& .MuiTableSortLabel-root": { color: "#fff" },
                "& .MuiTableSortLabel-icon": { color: "#fff !important" },
                "& .MuiIconButton-root": { color: "#fff" },
                "& svg": { color: "#fff" },
              },
            }}
            muiTableBodyCellProps={{ sx: { fontFamily: FONT, fontSize: "12px" } }}
            {...rest}
          />
        </div>
      </ThemeProvider>
    </div>
  );
}
