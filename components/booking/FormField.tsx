import Image from "next/image";
import type { HTMLInputAutoCompleteAttribute } from "react";
import type { CustomerField } from "@/lib/checkout-validation";

export interface FormFieldProps {
  name: CustomerField | "name" | "password" | "confirmation";
  label: string;
  placeholder: string;
  value: string;
  type?: "text" | "email" | "tel" | "password";
  autoComplete: HTMLInputAutoCompleteAttribute;
  icon: { src: string; width: number; height: number };
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}
export function FormField({
  name,
  label,
  placeholder,
  value,
  type = "text",
  autoComplete,
  icon,
  error,
  disabled,
  onChange,
  onBlur,
}: FormFieldProps) {
  const id = `checkout-${name}`;
  return (
    <div className={`checkout-field checkout-field-${name}`}>
      <div
        className={`checkout-field-box ${error ? "checkout-field-invalid" : ""}`}
      >
        <Image src={icon.src} alt="" width={icon.width} height={icon.height} />
        <div>
          <label htmlFor={id}>{label}</label>
          <input
            id={id}
            name={name}
            type={type}
            autoComplete={autoComplete}
            value={value}
            placeholder={placeholder}
            required
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
          />
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} className="checkout-error">
          {error}
        </p>
      )}
    </div>
  );
}
