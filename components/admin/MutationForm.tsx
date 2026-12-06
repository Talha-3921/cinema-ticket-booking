"use client";

import { useActionState, useRef, useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export interface AdminFormState { error?: string }
export type AdminMutation = (state: AdminFormState, data: FormData) => Promise<AdminFormState>;

export function MutationForm({ action, children, label }: { action: AdminMutation; children: ReactNode; label: string }) {
  const [state, submit, pending] = useActionState(action, {});
  return <form action={submit} className="admin-form">
    <fieldset disabled={pending}>{children}</fieldset>
    {state.error && <p role="alert" className="admin-feedback admin-error">{state.error}</p>}
    <button type="submit" disabled={pending} className="admin-button admin-primary">{pending ? "Saving…" : label}</button>
  </form>;
}
export function DeleteRecord({ action, id, name }: { action: AdminMutation; id: string; name: string }) {
  const [state, submit, pending] = useActionState(action, {});
  const [open, setOpen] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  return <div className="admin-delete">
    <form ref={form} action={submit}><input type="hidden" name="id" value={id} />
      <button type="button" disabled={pending} className="admin-button admin-danger" onClick={() => setOpen(true)} aria-label={"Delete " + name}>{pending ? "Deleting…" : "Delete"}</button>
    </form>
    <ConfirmDialog open={open} title={"Delete " + name + "?"} description="This removes the record if no dependent history needs it." cancelLabel="Keep record" confirmLabel="Delete record"
      onCancel={() => setOpen(false)} onConfirm={() => { setOpen(false); form.current?.requestSubmit(); }} />
    {state.error && <p role="alert" className="admin-feedback admin-error">{state.error}</p>}
  </div>;
}
