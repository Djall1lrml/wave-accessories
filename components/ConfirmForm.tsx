"use client";
import type { ReactNode } from "react";

export default function ConfirmForm({
  action,
  message,
  children,
}: {
  action: (fd: FormData) => Promise<void>;
  message: string;
  children: ReactNode;
}) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </form>
  );
}
