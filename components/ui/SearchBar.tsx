import Image from "next/image";
export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}
export function SearchBar({
  value,
  onChange,
  label = "Search movies by title or genre",
}: SearchBarProps) {
  return (
    <label className="explore-search">
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search"
        autoComplete="off"
      />
      <Image
        src="/assets/icons/search-control.svg"
        alt=""
        width={32}
        height={32}
        className="pointer-events-none absolute right-5 top-[14px]"
      />
    </label>
  );
}
