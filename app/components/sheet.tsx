import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { type KeyboardEventHandler, type ReactNode, useRef } from "react";
import { Button } from "~/components/button";
import { iconButtonClass } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Stays visible below the scrollable content. */
  footer?: ReactNode;
  /** "wide" suits photos on large screens. */
  size?: "default" | "wide";
  onKeyDown?: KeyboardEventHandler;
  children?: ReactNode;
}

/** Bottom sheet on phones, centered dialog on larger screens. */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  footer,
  size = "default",
  onKeyDown,
  children,
}: SheetProps) {
  useI18n();
  const openerRef = useRef<Element | null>(null);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none!" />
        <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          <Dialog.Content
            // Sheets are opened from state, without Dialog.Trigger, so Radix does not know
            // where to return focus. Remember the opener ourselves.
            onOpenAutoFocus={() => {
              openerRef.current = document.activeElement;
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              if (openerRef.current instanceof HTMLElement) {
                openerRef.current.focus();
              }
            }}
            {...(description ? {} : { "aria-describedby": undefined })}
            onKeyDown={onKeyDown}
            className={cn(
              "pointer-events-auto flex max-h-[85dvh] w-full flex-col rounded-t-2xl bg-canvas outline-none data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in motion-reduce:animate-none! sm:rounded-2xl",
              size === "wide" ? "sm:max-w-5xl" : "sm:max-w-lg",
            )}
          >
            <div className="flex items-center gap-2 py-2 pr-2 pl-4">
              <Dialog.Title className="min-w-0 flex-1 text-lg font-semibold">{title}</Dialog.Title>
              <Dialog.Close aria-label={t("Закрыть")} className={iconButtonClass}>
                <X aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4",
                !footer && "pb-[calc(1rem+env(safe-area-inset-bottom))]",
              )}
            >
              {description ? (
                <Dialog.Description className="mb-4 text-muted">{description}</Dialog.Description>
              ) : null}
              {children}
            </div>
            {footer ? (
              <div className="flex flex-wrap items-center gap-3 border-t border-border p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                {footer}
              </div>
            ) : null}
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface ConfirmSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export function ConfirmSheet({ confirmLabel, onConfirm, ...sheet }: ConfirmSheetProps) {
  useI18n();
  return (
    <Sheet
      {...sheet}
      footer={
        <>
          <Button variant="secondary" className="flex-1" onClick={() => sheet.onOpenChange(false)}>
            {t("Отмена")}
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              sheet.onOpenChange(false);
              onConfirm();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
