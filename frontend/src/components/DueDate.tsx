import type { CustomCellRendererProps } from "ag-grid-react";
import type { Task } from "../types";
import { formatDate, isOverdue } from "../utils/format";

export default function DueDateCell({ value, data }: CustomCellRendererProps<Task, string | null>) {
  if (!value || !data) return <span className="text-gray-400">-</span>;

  return isOverdue(data) ? (
    <span className="text-red-600">
      {formatDate(value)}
      <span className="ml-1 rounded bg-red-50 px-1.5 text-xs">Overdue</span>
    </span>
  ) : (
    <span>{formatDate(value)}</span>
  );
}