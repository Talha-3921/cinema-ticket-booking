import Image from "next/image";
export interface FilterDropdownProps {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}
export function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: FilterDropdownProps) {
  return (
    <label
      className="explore-filter explore-dropdown"
      data-selected={value !== ""}
    >
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{label}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <Image
        src="/assets/icons/filter-chevron.svg"
        alt=""
        width={12}
        height={12}
        className="pointer-events-none absolute right-5"
      />
    </label>
  );
}
