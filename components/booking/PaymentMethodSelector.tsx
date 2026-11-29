import type { PaymentMethod } from "@/types";
import { PaymentMethodCard } from "./PaymentMethodCard";

export interface PaymentMethodSelectorProps {
  methods: readonly PaymentMethod[];
  value: string | null;
  error?: string;
  disabled?: boolean;
  onChange: (id: string) => void;
}
export function PaymentMethodSelector({
  methods,
  value,
  error,
  disabled,
  onChange,
}: PaymentMethodSelectorProps) {
  return (
    <fieldset
      className="checkout-payment"
      aria-describedby="checkout-payment-note"
    >
      <legend>Payment Method</legend>
      <div className="payment-method-options">
        {methods.map((method) => (
          <PaymentMethodCard
            key={method.id}
            method={method}
            selected={value === method.id}
            disabled={disabled}
            invalid={!!error}
            onChange={onChange}
          />
        ))}
      </div>
      {error && (
        <p id="checkout-payment-error" className="checkout-error">
          {error}
        </p>
      )}
      <p id="checkout-payment-note" className="checkout-payment-note">
        Mock payment only. No real payment is processed.
      </p>
    </fieldset>
  );
}
