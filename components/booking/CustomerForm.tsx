"use client";

import { useState, type FormEvent } from "react";
import type { CustomerDetails } from "@/types";
import {
  validateCustomer,
  type CustomerField,
} from "@/lib/checkout-validation";
import { paymentMethods } from "@/data/payment-methods";
import { Button } from "@/components/ui/Button";
import { FormField } from "./FormField";
import { PaymentMethodSelector } from "./PaymentMethodSelector";

export interface CustomerFormProps {
  customer: CustomerDetails;
  paymentMethodId: string | null;
  busy: boolean;
  bookingError?: string | null;
  onCustomerChange: (details: Partial<CustomerDetails>) => void;
  onPaymentChange: (id: string) => void;
  onConfirm: () => void;
}
export function CustomerForm({
  customer,
  paymentMethodId,
  busy,
  bookingError,
  onCustomerChange,
  onPaymentChange,
  onConfirm,
}: CustomerFormProps) {
  const [touched, setTouched] = useState<
    Partial<Record<CustomerField, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const errors = validateCustomer(customer);
  const paymentError =
    submitted && !paymentMethods.some((method) => method.id === paymentMethodId)
      ? "Select a mock payment method."
      : undefined;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setSubmitted(true);
    if (
      Object.keys(errors).length ||
      !paymentMethods.some((method) => method.id === paymentMethodId)
    ) {
      // Errors render before focus is moved to the first invalid native control.
      const form = event.currentTarget;
      requestAnimationFrame(() =>
        form
          .querySelector<HTMLInputElement>(
            '[aria-invalid="true"], [data-invalid="true"]',
          )
          ?.focus(),
      );
      return;
    }
    onConfirm();
  }
  return (
    <form
      className="checkout-form"
      noValidate
      onSubmit={submit}
      aria-label="Customer details and mock payment"
    >
      <h2>Customer Details</h2>
      <div className="checkout-fields">
        <FormField
          name="fullName"
          label="Full Name"
          placeholder="Enter your full name"
          value={customer.fullName}
          autoComplete="name"
          icon={{
            src: "/assets/icons/checkout-person.svg",
            width: 32,
            height: 32,
          }}
          error={submitted || touched.fullName ? errors.fullName : undefined}
          disabled={busy}
          onChange={(fullName) => onCustomerChange({ fullName })}
          onBlur={() =>
            setTouched((current) => ({ ...current, fullName: true }))
          }
        />
        <FormField
          name="email"
          label="Email Address"
          placeholder="you@example.com"
          value={customer.email}
          type="email"
          autoComplete="email"
          icon={{
            src: "/assets/icons/checkout-email.svg",
            width: 33.1804,
            height: 33.1804,
          }}
          error={submitted || touched.email ? errors.email : undefined}
          disabled={busy}
          onChange={(email) => onCustomerChange({ email })}
          onBlur={() => setTouched((current) => ({ ...current, email: true }))}
        />
        <FormField
          name="phone"
          label="Phone Number"
          placeholder="03XX-XXXXXXX"
          value={customer.phone}
          type="tel"
          autoComplete="tel"
          icon={{
            src: "/assets/icons/checkout-phone.svg",
            width: 33.1528,
            height: 33.1528,
          }}
          error={submitted || touched.phone ? errors.phone : undefined}
          disabled={busy}
          onChange={(phone) => onCustomerChange({ phone })}
          onBlur={() => setTouched((current) => ({ ...current, phone: true }))}
        />
      </div>
      <PaymentMethodSelector
        methods={paymentMethods}
        value={paymentMethodId}
        onChange={onPaymentChange}
        error={paymentError}
        disabled={busy}
      />
      {bookingError && (
        <p role="alert" className="checkout-error">
          {bookingError}
        </p>
      )}
      <div className="checkout-submit">
        <Button type="submit" disabled={busy}>
          {busy ? "Confirming…" : "Confirm Booking"}
        </Button>
      </div>
    </form>
  );
}
