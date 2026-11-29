import type { CustomerDetails } from "@/types";

export type CustomerField = keyof CustomerDetails;
export type CustomerErrors = Partial<Record<CustomerField, string>>;

/** Supported demo mobile formats: 03XX..., +923XX..., 00923XX..., with spaces/hyphens. */
export function isPakistaniMobile(phone: string): boolean {
  return /^(?:03\d{9}|\+923\d{9}|00923\d{9})$/.test(
    phone.trim().replace(/[\s-]/g, ""),
  );
}
export function validateCustomer(customer: CustomerDetails): CustomerErrors {
  const errors: CustomerErrors = {};
  if (!customer.fullName.trim()) errors.fullName = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(customer.email.trim()))
    errors.email = "Enter a valid email address, such as you@example.com.";
  if (!isPakistaniMobile(customer.phone))
    errors.phone =
      "Enter a Pakistani mobile number: 03XX-XXXXXXX or +92 3XX XXXXXXX.";
  return errors;
}
