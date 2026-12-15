import type { CustomCellRendererProps } from "ag-grid-react";
import type { Task } from "../types";
import type { TaskGridProps } from "./TaskGrid";

// AG Grid's props (data, value...) + our callbacks from cellRendererParams
type TaskActionsProps = CustomCellRendererProps<Task> &
  Pick<TaskGridProps, "onEdit" | "onDelete" | "onStatusChange">;

const buttonClass = "rounded p-1 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function TaskActions({ data, onEdit, onDelete, onStatusChange }: TaskActionsProps) {
  if (!data) return null;

  return (
    <div className="flex h-full items-center gap-2">
      <button
        type="button"
        title="Edit"
        aria-label={`Edit ${data.title}`}
        onClick={() => onEdit(data)}
        className={`${buttonClass} text-gray-600 hover:text-blue-600`}
      >
        ✎
      </button>

      {data.status !== "completed" && (
        <button
          type="button"
          title="Mark complete"
          aria-label={`Mark ${data.title} as complete`}
          onClick={() => onStatusChange(data, "completed")}
          className={`${buttonClass} text-green-600 hover:text-green-700`}
        >
          ✓
        </button>
      )}

      <button
        type="button"
        title="Delete"
        aria-label={`Delete ${data.title}`}
        onClick={() => onDelete(data)}
        className={`${buttonClass} text-red-600 hover:text-red-700`}
      >
        🗑
      </button>
    </div>
  );
}