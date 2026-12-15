import { useCallback, useEffect, useState } from "react";
import type { JSX } from "react";
import { getTasks, updateTask, deleteTask } from "../api/tasks";
import { getCategories } from "../api/categories";
import type { Category, Task, TaskCounts, TaskFilters, TaskStatus } from "../types";
import FilterBar from "../components/FilterBar";
import StatCards from "../components/StatCards";
import TaskGrid from "../components/TaskGrid";
import EmptyState from "../components/EmptyState";
import TaskFormModal from "../components/TaskFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import Toast from "../components/Toast";
import type { ToastMessage } from "../components/Toast";
import { statusLabel } from "../utils/format";

type ModalState = { mode: "closed" } | { mode: "create" } | { mode: "edit"; task: Task };

const EMPTY_FILTERS: TaskFilters = { status: "", category_id: "" };
const TOAST_DURATION_MS = 3000;

export default function TaskView(): JSX.Element {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<TaskCounts | null>(null);
  const [filters, setFilters] = useState<TaskFilters>(EMPTY_FILTERS);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [modal, setModal] = useState<ModalState>({ mode: "closed" });
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setError("Couldn't load categories."));
  }, []);

  useEffect(() => {
    let ignore = false;

    getTasks(filters)
      .then(({ data, meta }) => {
        if (ignore) return;
        setTasks(data);
        setCounts(meta?.counts ?? null);
      })
      .catch(() => {
        if (!ignore) setError("Couldn't load tasks.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [filters, reloadKey]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadKey((k) => k + 1);
  }, []);

  const updateFilters = useCallback((next: TaskFilters) => {
    setLoading(true);
    setError("");
    setFilters({ ...next });
  }, []);

  const showToast = useCallback((text: string, type: ToastMessage["type"] = "success") => {
    setToast({ id: Date.now(), text, type });
  }, []);

  const closeModal = useCallback(() => setModal({ mode: "closed" }), []);
  const handleEdit = useCallback((task: Task) => setModal({ mode: "edit", task }), []);
  const handleDeleteRequest = useCallback((task: Task) => setTaskToDelete(task), []);

  const handleStatusChange = useCallback(
    async (task: Task, status: TaskStatus) => {
      try {
        const updated = await updateTask(task.id, { status });
        setTasks((current) => current.map((t) => (t.id === updated.id ? updated : t)));
        showToast(`"${updated.title}" marked as ${statusLabel(status).toLowerCase()}.`);
        refresh();
      } catch {
        showToast("Couldn't update the task status.", "error");
      }
    },
    [refresh, showToast]
  );

  async function confirmDelete() {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      const message = await deleteTask(taskToDelete.id);
      setTasks((current) => current.filter((t) => t.id !== taskToDelete.id));
      setTaskToDelete(null);
      showToast(message);
      refresh();
    } catch {
      showToast("Couldn't delete the task.", "error");
    } finally {
      setDeleting(false);
    }
  }

  function handleSaved() {
    showToast(modal.mode === "edit" ? "Task updated successfully." : "Task created successfully.");
    closeModal();
    refresh();
  }

  function clearFilters() {
    updateFilters(EMPTY_FILTERS);
    setSearch("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-500">Manage and track your work.</p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ mode: "create" })}
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
        >
          + New task
        </button>
      </div>

      <StatCards counts={counts} />

      <FilterBar
        filters={filters}
        categories={categories}
        search={search}
        onFiltersChange={updateFilters}
        onSearchChange={setSearch}
        onClear={clearFilters}
      />

      {error && (
        <div className="flex items-center justify-between rounded-lg bg-red-50 px-4 py-3 text-red-700">
          <span>{error}</span>
          <button type="button" onClick={refresh} className="font-medium underline">
            Retry
          </button>
        </div>
      )}

      {!loading && tasks.length === 0 ? (
        <EmptyState onClear={clearFilters} />
      ) : (
        <TaskGrid
          tasks={tasks}
          loading={loading}
          search={search}
          onEdit={handleEdit}
          onDelete={handleDeleteRequest}
          onStatusChange={handleStatusChange}
        />
      )}

      {modal.mode !== "closed" && (
        <TaskFormModal
          key={modal.mode === "edit" ? modal.task.id : "new"}
          task={modal.mode === "edit" ? modal.task : undefined}
          categories={categories}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      )}

      {taskToDelete && (
        <ConfirmDialog
          title="Delete task"
          message={`Delete "${taskToDelete.title}"? This can't be undone.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}

      {toast && <Toast key={toast.id} toast={toast} onClose={() => setToast(null)} />}
    </div>
  );
}