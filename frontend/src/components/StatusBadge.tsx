import type { CustomCellRendererProps } from "ag-grid-react";
import type { Task, TaskStatus } from "../types";
import { statusLabel } from "../utils/format";

const styles: Record<TaskStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
};

export default function StatusBadge({ value }: CustomCellRendererProps<Task, TaskStatus>) {
  if (!value) return null;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles[value]}`}>
      {statusLabel(value)}
    </span>
  );
}