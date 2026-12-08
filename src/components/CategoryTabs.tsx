import type { Category } from "@/lib/types";

interface CategoryTabsProps {
  categories: Category[];
  selected: number | "all";
  onSelect: (id: number | "all") => void;
}

export default function CategoryTabs({ categories, selected, onSelect }: CategoryTabsProps) {
  const tabs = [{ id: "all" as const, name: "Semua" }, ...categories.map((c) => ({ id: Number(c.id), name: c.name }))];

  return (
    <div className="flex gap-2 overflow-x-auto p-1 -m-1">
      {tabs.map((tab) => {
        const active = selected === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(tab.id)}
            className={`bloom-pill-btn shrink-0 whitespace-nowrap h-10 px-4 text-sm font-medium border cursor-pointer ${
              active ? "wink bg-[var(--bg-surface)] border-[var(--border-strong)]" : "border-[var(--border-subtle)] text-[var(--ink-secondary)]"
            }`}
          >
            {tab.name}
          </button>
        );
      })}
    </div>
  );
}
