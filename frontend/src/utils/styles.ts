export function inputClass(hasError: boolean): string {
  const base = "w-full rounded-lg border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2";
  return hasError
    ? `${base} border-red-500 focus:ring-red-200`
    : `${base} border-gray-300 focus:border-blue-500 focus:ring-blue-100`;
}