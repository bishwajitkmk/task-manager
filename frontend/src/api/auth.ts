import api from "./client";
import type { ApiResponse, AuthResult, RegisterPayload, User } from "../types";

export const login = (email: string, password: string): Promise<AuthResult> =>
  api.post<ApiResponse<AuthResult>>("/login", { email, password }).then((r) => r.data.data);

export const register = (payload: RegisterPayload): Promise<AuthResult> =>
  api.post<ApiResponse<AuthResult>>("/register", payload).then((r) => r.data.data);

export const logout = (): Promise<void> => api.post("/logout").then(() => undefined);

export const fetchCurrentUser = (): Promise<User> => api.get<User>("/user").then((r) => r.data);