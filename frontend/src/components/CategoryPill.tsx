import type { CustomCellRendererProps } from "ag-grid-react";
import type { Task } from "../types";

export default function CategoryPill({ value }: CustomCellRendererProps<Task, string>) {
  if (!value || value === "-") {
    return <span className="text-gray-400">-</span>;
  }

  return (
    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-sm font-medium text-blue-700">
      {value}
    </span>
  );
}