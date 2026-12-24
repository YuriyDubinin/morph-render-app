import { Sheet } from "~/components/sheet";
import { AddressOptions } from "~/features/account/address-options";

interface AddressSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddressSheet({ open, onOpenChange }: AddressSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Куда доставить">
      <AddressOptions onSelect={() => onOpenChange(false)} />
    </Sheet>
  );
}
