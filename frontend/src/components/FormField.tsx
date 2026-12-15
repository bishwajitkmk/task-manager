import type { JSX, ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string[];
  children: ReactNode;
}

export default function FormField({ id, label, required, error, children }: FormFieldProps): JSX.Element {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-sm text-red-600">{error[0]}</p>}
    </div>
  );
}

export function inputClass(hasError: boolean): string {
  const base = "w-full rounded-lg border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2";
  return hasError
    ? `${base} border-red-500 focus:ring-red-200`
    : `${base} border-gray-300 focus:border-blue-500 focus:ring-blue-100`;
}