import type { JSX } from "react";
import type { TaskCounts } from "../types";

interface StatCardsProps {
  counts: TaskCounts | null; // null while loading
}

const CARDS: { key: keyof TaskCounts; label: string; badge: string }[] = [
  { key: "total", label: "Total tasks", badge: "bg-blue-50 text-blue-700" },
  { key: "pending", label: "Pending", badge: "bg-amber-50 text-amber-700" },
  { key: "in_progress", label: "In progress", badge: "bg-indigo-50 text-indigo-700" },
  { key: "completed", label: "Completed", badge: "bg-green-50 text-green-700" },
];

export default function StatCards({ counts }: StatCardsProps): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {CARDS.map((card) => (
        <div key={card.key} className="rounded-xl border border-gray-200 bg-white p-5">
          <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${card.badge}`}>
            {card.label}
          </span>
          <div className="mt-3 text-3xl font-bold text-gray-900">
            {counts ? (
              counts[card.key]
            ) : (
              <span className="inline-block h-8 w-10 animate-pulse rounded bg-gray-200" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}