import type { JSX } from "react";
import type { Category, TaskFilters, TaskStatus } from "../types";

interface FilterBarProps {
  filters: TaskFilters;
  categories: Category[];
  search: string;
  onFiltersChange: (filters: TaskFilters) => void;
  onSearchChange: (value: string) => void;
  onClear: () => void;
}

const STATUS_OPTIONS: { value: TaskStatus | ""; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

const inputClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none";

export default function FilterBar({
  filters,
  categories,
  search,
  onFiltersChange,
  onSearchChange,
  onClear,
}: FilterBarProps): JSX.Element {
  const hasFilters = filters.status !== "" || filters.category_id !== "" || search !== "";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {/* Status filter: sent to the API */}
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
        Status:
        <select
          className={inputClass}
          value={filters.status}
          onChange={(e) =>
            onFiltersChange({ ...filters, status: e.target.value as TaskStatus | "" })
          }
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {/* Category filter: sent to the API */}
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
        Category:
        <select
          className={inputClass}
          value={filters.category_id}
          onChange={(e) =>
            onFiltersChange({
              ...filters,
              category_id: e.target.value ? Number(e.target.value) : "",
            })
          }
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      {/* Search: client-side only (AG Grid quick filter in F6) */}
      <input
        type="search"
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className={`${inputClass} flex-1`}
      />

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          Clear
        </button>
      )}
    </div>
  );
}