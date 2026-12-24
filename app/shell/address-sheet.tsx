import { Sheet } from "~/components/sheet";
import { AddressOptions } from "~/features/account/address-options";
import { t, useI18n } from "~/i18n/translate";

interface AddressSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddressSheet({ open, onOpenChange }: AddressSheetProps) {
  useI18n();
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t("Куда доставить")}>
      <AddressOptions onSelect={() => onOpenChange(false)} />
    </Sheet>
  );
}
