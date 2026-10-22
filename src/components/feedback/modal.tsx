"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  /** Footer buttons, e.g. Cancel / Save */
  actions?: ReactNode;
  /** Extra classes for the box, e.g. "max-w-3xl" for wide detail views */
  className?: string;
  children: ReactNode;
};

export function Modal({ open, onClose, title, actions, className = "", children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} className="modal modal-bottom sm:modal-middle" onClose={onClose}>
      <div className={`modal-box max-h-[90dvh] ${className}`}>
        {title && <h3 className="text-lg font-semibold">{title}</h3>}
        <div className="py-4">{children}</div>
        {actions && <div className="modal-action">{actions}</div>}
      </div>
      {/* Clicking the backdrop closes the modal */}
      <form method="dialog" className="modal-backdrop">
        <button type="submit" aria-label="Close">
          close
        </button>
      </form>
    </dialog>
  );
}
