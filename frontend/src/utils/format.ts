import type { Task, TaskStatus } from "../types";

// "A very long description..." -> cut at max characters with an ellipsis
export function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

// "2026-12-18" -> "Dec 18, 2026"
// The T00:00:00 makes it a *local* date (without it, JS treats it as UTC)
export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

// "in_progress" -> "In progress"
export function statusLabel(status: TaskStatus): string {
  return STATUS_LABELS[status];
}

// Today's date as "YYYY-MM-DD" in the user's local time zone (not UTC)
function todayLocal(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Overdue is derived, never stored: past due date AND not completed
export function isOverdue(task: Task): boolean {
  if (!task.due_date || task.status === "completed") return false;
  return task.due_date < todayLocal(); // same "YYYY-MM-DD" format, so string compare works
}