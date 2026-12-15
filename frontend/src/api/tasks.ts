import api from "./client";
import type {ApiResponse, Task, TaskFilters, TaskListResponse, TaskPayLoad} from "../types";

// Option 1: no braces, so it returns implicitly
export const getTasks = (filters: TaskFilters) =>
  api.get<TaskListResponse>("/tasks", { params: cleanParams(filters) }).then((r) => r.data);

export const updateTask = (id: number, payload: Partial<TaskPayLoad>): Promise<Task> =>
  api.put<ApiResponse<Task>>(`/tasks/${id}`, payload).then((r) => r.data.data);

export const createTask = (payload: TaskPayLoad): Promise<Task> =>
  api.post<ApiResponse<Task>>("/tasks", payload).then((r) => r.data.data);

export const deleteTask = (id: number): Promise<string> =>
  api
    .delete<ApiResponse<null>>(`/tasks/${id}`)
    .then((r) => r.data.message ?? "Task deleted successfully.");

function cleanParams(filters: TaskFilters) {
  return Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ""));
}
