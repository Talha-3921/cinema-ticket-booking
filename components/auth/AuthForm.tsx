"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, registerAction } from "@/app/auth-actions";
import { FormField, type FormFieldProps } from "@/components/booking/FormField";
import { Button } from "@/components/ui/Button";

interface AuthFormProps { mode: "login" | "register"; callbackUrl: string; registered?: boolean }
type Field = FormFieldProps["name"] & ("name" | "email" | "password" | "confirmation");
const fields: { key: Field; label: string; hint: string; icon: string; auto: FormFieldProps["autoComplete"] }[] = [
  { key: "name", label: "Full name", hint: "Your name", icon: "checkout-person", auto: "name" },
  { key: "email", label: "Email address", hint: "you@example.com", icon: "checkout-email", auto: "email" },
  { key: "password", label: "Password", hint: "Enter your password", icon: "checkout-person", auto: "new-password" },
  { key: "confirmation", label: "Confirm password", hint: "Re-enter your password", icon: "checkout-person", auto: "new-password" },
];

export function AuthForm({ mode, callbackUrl, registered }: AuthFormProps) {
  const register = mode === "register";
  const [state, action, pending] = useActionState(register ? registerAction : loginAction, {});
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", password: "", confirmation: "" });
  const [visible, setVisible] = useState({ password: false, confirmation: false });
  return <form action={action} noValidate className="account-form">
    <input type="hidden" name="callbackUrl" value={callbackUrl} />
    {registered && <p role="status">Account created. You can now sign in.</p>}
    {state.message && <p className="account-message" role="alert">{state.message}</p>}
    {fields.filter(({ key }) => register || key === "email" || key === "password").map(({ key, label, hint, icon, auto }) => {
      const secret = key === "password" || key === "confirmation";
      return <div key={key} className="account-field">
        <FormField name={key} label={label} placeholder={hint} value={values[key]}
          type={secret && !visible[key] ? "password" : key === "email" ? "email" : "text"}
          autoComplete={!register && secret ? "current-password" : auto} icon={{ src: "/assets/icons/" + icon + ".svg", width: 23, height: 23 }}
          error={state.errors?.[key]?.[0]}
          onChange={value => setValues(current => ({ ...current, [key]: value }))} onBlur={() => undefined} />
        {secret && <button type="button" className="account-visibility" aria-label={(visible[key] ? "Hide " : "Show ") + label.toLowerCase()}
          onClick={() => setVisible(current => ({ ...current, [key]: !current[key] }))}>{visible[key] ? "Hide" : "Show"}</button>}
      </div>;
    })}
    <Button type="submit" disabled={pending}>{pending ? "Please wait…" : register ? "Create Account" : "Sign In"}</Button>
    <p>{register ? "Already have an account? " : "New to Newxlist? "}<Link href={(register ? "/login" : "/register") + "?callbackUrl=" + encodeURIComponent(callbackUrl)}>{register ? "Sign In" : "Create an account"}</Link></p>
  </form>;
}
