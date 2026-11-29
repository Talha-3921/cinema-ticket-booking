import Image from "next/image";
import type { PaymentMethod } from "@/types";

const presentation = {
  card: {
    title: "Card Payment",
    subtitle: "Visa, Mastercard etc.",
    width: 33.4849,
    height: 27.3967,
  },
  wallet: {
    title: "Digital Wallet",
    subtitle: "Easypaisa, Jazzcash etc.",
    width: 33.3175,
    height: 27.6098,
  },
  cash: {
    title: "Cash Payment",
    subtitle: "At Cinema",
    width: 36.5289,
    height: 22.8306,
  },
};
export interface PaymentMethodCardProps {
  method: PaymentMethod;
  selected: boolean;
  disabled?: boolean;
  invalid?: boolean;
  onChange: (id: string) => void;
}
export function PaymentMethodCard({
  method,
  selected,
  disabled,
  invalid,
  onChange,
}: PaymentMethodCardProps) {
  const display = presentation[method.kind];
  return (
    <label className="payment-method-card">
      <input
        className="sr-only"
        type="radio"
        name="payment-method"
        value={method.id}
        checked={selected}
        disabled={disabled}
        data-invalid={!!invalid}
        aria-describedby={
          invalid
            ? "checkout-payment-error checkout-payment-note"
            : "checkout-payment-note"
        }
        onChange={() => onChange(method.id)}
      />
      <span className="payment-method-box">
        <span className="payment-method-icon">
          <Image
            src={`/assets/icons/checkout-${method.kind}.svg`}
            alt=""
            width={display.width}
            height={display.height}
          />
        </span>
        <span>
          <span className="payment-method-title">{display.title}</span>
          <span className="payment-method-subtitle">{display.subtitle}</span>
        </span>
      </span>
    </label>
  );
}
