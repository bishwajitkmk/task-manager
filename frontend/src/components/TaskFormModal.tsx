import { useEffect, useState } from "react";
import type { FormEvent, JSX } from "react";
import { isAxiosError } from "axios";
import { createTask, updateTask } from "../api/tasks";
import type { ApiErrorResponse, Category, Task, TaskPayLoad, TaskStatus, ValidationErrors } from "../types";
import FormField from "./FormField";
import { inputClass } from "../utils/styles";

interface TaskFormModalProps {
  task?: Task;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

export default function TaskFormModal({ task, categories, onClose, onSaved }: TaskFormModalProps): JSX.Element {
  const isEdit = task !== undefined;

  const [form, setForm] = useState<TaskPayLoad>({
    title: task?.title ?? "",
    description: task?.description ?? null,
    category_id: task?.category?.id ?? "",
    status: task?.status ?? "pending",
    due_date: task?.due_date ?? null,
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !saving) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  function setField<K extends keyof TaskPayLoad>(key: K, value: TaskPayLoad[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const payload: TaskPayLoad = {
      ...form,
      description: form.description || null,
      due_date: form.due_date || null,
    };

    try {
      if (task) {
        await updateTask(task.id, payload);
      } else {
        await createTask(payload);
      }
      onSaved();
    } catch (err) {
      if (isAxiosError<ApiErrorResponse>(err) && err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        const message = isAxiosError<ApiErrorResponse>(err) ? err.response?.data?.message : undefined;
        setErrors({ general: [message ?? "Something went wrong. Please try again."] });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="task-form-title" className="text-xl font-semibold text-gray-900">
            {isEdit ? "Edit task" : "Create task"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="rounded p-1 text-gray-500 hover:text-gray-800"
          >
            ✕
          </button>
        </div>

        {errors.general && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errors.general[0]}</div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField id="title" label="Title" required error={errors.title}>
            <input
              id="title"
              type="text"
              autoFocus
              placeholder="Enter task title"
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              className={inputClass(Boolean(errors.title))}
            />
          </FormField>

          <FormField id="description" label="Description" error={errors.description}>
            <textarea
              id="description"
              rows={3}
              placeholder="Add more details (optional)..."
              value={form.description ?? ""}
              onChange={(e) => setField("description", e.target.value)}
              className={inputClass(Boolean(errors.description))}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="category_id" label="Category" required error={errors.category_id}>
              <select
                id="category_id"
                value={form.category_id}
                onChange={(e) => setField("category_id", e.target.value ? Number(e.target.value) : "")}
                className={inputClass(Boolean(errors.category_id))}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="status" label="Status" error={errors.status}>
              <select
                id="status"
                value={form.status}
                onChange={(e) => setField("status", e.target.value as TaskStatus)}
                className={inputClass(Boolean(errors.status))}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField id="due_date" label="Due date" error={errors.due_date}>
            <input
              id="due_date"
              type="date"
              value={form.due_date ?? ""}
              onChange={(e) => setField("due_date", e.target.value || null)}
              className={inputClass(Boolean(errors.due_date))}
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : isEdit ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}