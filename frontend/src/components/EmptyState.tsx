interface EmptyStateProps {
  onClear: () => void;
}

export default function EmptyState({ onClear }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
      <p className="font-medium text-gray-700">No tasks match these filters.</p>
      <button type="button" onClick={onClear} className="mt-2 text-blue-600 underline">
        Clear filters
      </button>
    </div>
  );
}