export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  id?: string;
  className?: string;
}
export function SectionHeading({
  title,
  subtitle,
  id,
  className = "",
}: SectionHeadingProps) {
  return (
    <header className={className}>
      <h2
        id={id}
        className="font-display text-[64px] font-normal leading-[50px] tracking-normal"
      >
        {title}
      </h2>
      {subtitle && (
        <p className="ml-[3px] font-suisse text-[20px] leading-[34px] text-muted">
          {subtitle}
        </p>
      )}
    </header>
  );
}
