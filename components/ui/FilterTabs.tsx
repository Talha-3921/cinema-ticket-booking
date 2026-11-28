import Image from "next/image";
import type { Movie } from "@/types";
export type ShowingFilter = "all" | Movie["status"];
export interface FilterTabsProps {
  value: ShowingFilter;
  onChange: (value: ShowingFilter) => void;
}
const options: { label: string; value: ShowingFilter }[] = [
  { label: "All Films", value: "all" },
  { label: "Now Showing", value: "now-showing" },
  { label: "Coming Soon", value: "coming-soon" },
];
export function FilterTabs({ value, onChange }: FilterTabsProps) {
  return (
    <div
      role="group"
      aria-label="Showing status"
      className="explore-status-filters"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="explore-filter"
        >
          {option.label}
          <Image
            src="/assets/icons/filter-chevron.svg"
            alt=""
            width={12}
            height={12}
          />
        </button>
      ))}
    </div>
  );
}
