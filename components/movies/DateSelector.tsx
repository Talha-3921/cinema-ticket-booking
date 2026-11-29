export interface DateSelectorProps {
  value: string;
  onChange: (date: string) => void;
  disabled?: boolean;
}
export function DateSelector({
  value,
  onChange,
  disabled = false,
}: DateSelectorProps) {
  return (
    <label className="detail-date">
      <span className="sr-only">Showtime date</span>
      <input
        aria-label="Showtime date"
        type="date"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
