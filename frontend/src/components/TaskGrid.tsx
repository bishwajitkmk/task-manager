import { useMemo } from "react";
import type { JSX } from "react";
import { AllCommunityModule, themeQuartz } from "ag-grid-community";
import type { ColDef, GridSizeChangedEvent } from "ag-grid-community";
import { AgGridProvider, AgGridReact } from "ag-grid-react";
import type { Task, TaskStatus } from "../types";
import { truncate } from "../utils/format";
import CategoryPill from "./CategoryPill";
import DueDateCell from "./DueDate";
import StatusBadge from "./StatusBadge";
import TaskActions from "./TaskActions";


export interface TaskGridProps {
  tasks: Task[];
  loading: boolean;
  search: string;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}


const modules = [AllCommunityModule];


const theme = themeQuartz.withParams({
  accentColor: "#2563eb", // Tailwind blue-600
  fontFamily: "inherit",
  headerFontWeight: 600,
  rowHeight: 52,
  borderRadius: 8,
});

// Columns hidden on small screens (by colId)
const MOBILE_HIDDEN_COLUMNS = ["description", "category"];
const MOBILE_BREAKPOINT = 768; 

export default function TaskGrid({
  tasks,
  loading,
  search,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskGridProps): JSX.Element {
  const columnDefs = useMemo<ColDef<Task>[]>(
    () => [
      {
        field: "title",
        headerName: "Task",
        flex: 2,
        minWidth: 160,
      },
      {
        colId: "description",
        field: "description",
        headerName: "Description",
        flex: 3,
        minWidth: 200,
        valueFormatter: (p) => truncate(p.value ?? "", 60),
        tooltipField: "description",
      },
      {
        colId: "category",
        headerName: "Category",
        flex: 1,
        minWidth: 120,
        valueGetter: (p) => p.data?.category?.name ?? "-",
        cellRenderer: CategoryPill,
      },
      {
        field: "due_date",
        headerName: "Due date",
        flex: 1,
        minWidth: 140,
        cellRenderer: DueDateCell, // red + "Overdue" tag when past
      },
      {
        field: "status",
        headerName: "Status",
        flex: 1,
        minWidth: 130,
        cellRenderer: StatusBadge,
      },
      {
        colId: "actions",
        headerName: "Actions",
        minWidth: 140,
        sortable: false,
        filter: false,
        cellRenderer: TaskActions,
        cellRendererParams: { onEdit, onDelete, onStatusChange },
      },
    ],
    [onEdit, onDelete, onStatusChange]
  );

  // Hide less important columns on mobile, show them again on wider screens
  function handleGridSizeChanged(e: GridSizeChangedEvent<Task>) {
    e.api.setColumnsVisible(MOBILE_HIDDEN_COLUMNS, window.innerWidth >= MOBILE_BREAKPOINT);
  }

  return (
    <AgGridProvider modules={modules}>
      <div className="h-[560px] w-full">
        <AgGridReact<Task>
          theme={theme}
          rowData={tasks}
          columnDefs={columnDefs}
          quickFilterText={search}
          loading={loading}
          getRowId={(p) => String(p.data.id)}
          defaultColDef={{ sortable: true, resizable: true }}
          pagination={true}
          paginationPageSize={10}
          paginationPageSizeSelector={[10, 20, 50]}
          tooltipShowDelay={300}
          onGridSizeChanged={handleGridSizeChanged}
        />
      </div>
    </AgGridProvider>
  );
}