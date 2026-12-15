import { useState } from "react";
import type { FormEvent, JSX } from "react";
import { isAxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import { inputClass } from "../utils/styles";
import type { ApiErrorResponse, RegisterPayload, ValidationErrors } from "../types";

type Mode = "login" | "register";

const EMPTY_FORM: RegisterPayload = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
};

const DEMO_EMAIL = "user@example.com";
const DEMO_PASSWORD = "password";

export default function AuthView(): JSX.Element {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState<RegisterPayload>(EMPTY_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isLogin = mode === "login";

  function setField<K extends keyof RegisterPayload>(key: K, value: RegisterPayload[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function switchMode(next: Mode) {
    setMode(next);
    setErrors({});
    setForm((current) => ({ ...EMPTY_FORM, email: current.email }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
    } catch (err) {
      if (isAxiosError<ApiErrorResponse>(err) && err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else if (isAxiosError<ApiErrorResponse>(err) && err.response?.status === 429) {
        setErrors({ general: ["Too many attempts. Please wait a minute and try again."] });
      } else {
        setErrors({ general: ["Something went wrong. Please try again."] });
      }
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
              ✓
            </span>
            <span className="text-xl font-bold text-gray-900">Taskflow</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{isLogin ? "Welcome back" : "Create an account"}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {isLogin ? "Sign in to your account" : "Start managing your tasks"}
          </p>
        </div>

        {errors.general && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errors.general[0]}</div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {!isLogin && (
            <FormField id="name" label="Name" required error={errors.name}>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                className={inputClass(Boolean(errors.name))}
              />
            </FormField>
          )}

          <FormField id="email" label="Email address" required error={errors.email}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              className={inputClass(Boolean(errors.email))}
            />
          </FormField>

          <FormField id="password" label="Password" required error={errors.password}>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={form.password}
                onChange={(e) => setField("password", e.target.value)}
                className={`${inputClass(Boolean(errors.password))} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-gray-500 hover:text-gray-800"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </FormField>

          {!isLogin && (
            <FormField id="password_confirmation" label="Confirm password" required>
              <input
                id="password_confirmation"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password_confirmation}
                onChange={(e) => setField("password_confirmation", e.target.value)}
                className={inputClass(false)}
              />
            </FormField>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="mt-6 border-t border-gray-100 pt-4 text-center text-sm text-gray-500">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => switchMode(isLogin ? "register" : "login")}
            className="font-medium text-blue-600 hover:underline"
          >
            {isLogin ? "Create an account" : "Sign in"}
          </button>
        </div>

        {isLogin && (
          <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2 text-center text-xs text-gray-500">
            Demo: {DEMO_EMAIL} / {DEMO_PASSWORD}
          </p>
        )}
      </div>
    </div>
  );
}