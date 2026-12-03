"use client";

import { useEffect, useRef } from "react";

type ModalProps = { label: string; className: string; onClose: () => void; children: React.ReactNode };

// A pop-up over a darkened page, using the browser's own dialog: it keeps the
// keyboard inside, and Escape closes it. `className` sizes it.
export default function Modal({ label, className, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    // jsdom has no showModal.
    if (dialog && !dialog.open) dialog.showModal?.();
  }, []);

  return (
    <dialog
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onCancel={(event) => {
        // The page decides when it closes.
        event.preventDefault();
        onClose();
      }}
      className={`m-auto w-full rounded-xl border border-zinc-300 bg-white p-4 text-zinc-900 backdrop:bg-black/50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 ${className}`}
    >
      {children}
    </dialog>
  );
}
