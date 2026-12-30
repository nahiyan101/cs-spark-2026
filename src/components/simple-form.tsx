"use client";

import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/app/actions/auth";
import { Message, primary } from "./ui";

/** A form that shows the error or success message returned by its server action. */
export function SimpleForm({ action, submit, children }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-4">
      {children}
      <Message state={state} />
      <button className={primary} disabled={pending}>{submit}</button>
    </form>
  );
}
