import Image from "next/image";
import type { Movie } from "@/types";
export type ShowingFilter = "all" | Movie["status"];
export interface FilterTabOption<T extends string> {
  label: string;
  value: T;
}
export interface FilterTabsProps<T extends string = ShowingFilter> {
  value: T;
  onChange: (value: T) => void;
  options?: readonly FilterTabOption<T>[];
  label?: string;
  showChevron?: boolean;
  className?: string;
}
const options: { label: string; value: ShowingFilter }[] = [
  { label: "All Films", value: "all" },
  { label: "Now Showing", value: "now-showing" },
  { label: "Coming Soon", value: "coming-soon" },
];
export function FilterTabs<T extends string = ShowingFilter>({
  value,
  onChange,
  options: suppliedOptions,
  label = "Showing status",
  showChevron = true,
  className = "",
}: FilterTabsProps<T>) {
  const tabs =
    suppliedOptions ?? (options as unknown as readonly FilterTabOption<T>[]);
  return (
    <div
      role="group"
      aria-label={label}
      className={`explore-status-filters ${className}`}
    >
      {tabs.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="explore-filter"
        >
          {option.label}
          {showChevron && (
            <Image
              src="/assets/icons/filter-chevron.svg"
              alt=""
              width={12}
              height={12}
            />
          )}
        </button>
      ))}
    </div>
  );
}
