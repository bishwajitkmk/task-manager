export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface Category { id: number; name: string }

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: string | null;
  category?: Category;
  created_at: string;
  updated_at: string;
}

export interface TaskPayLoad {
  title: string;
  description: string | null;
  category_id: number | "";
  status: TaskStatus;
  due_date: string | null;
}

export interface TaskFilters {
  status: TaskStatus | "";
  category_id: number | "";
}

export interface TaskCounts {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
}

export interface ApiResponse<T> {
  message?: string;
  data: T;
}

export interface TaskListResponse extends ApiResponse<Task[]> {
  meta?: {
    counts: TaskCounts;
  }
}

export type ValidationErrors = Record<string, string[]>;
export interface ApiErrorResponse {
  message: string;
  errors?: ValidationErrors;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResult {
  user: User;
  token: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}