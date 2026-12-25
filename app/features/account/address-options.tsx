import { Disclosure } from "~/components/disclosure";
import { OptionRow } from "~/components/option-row";
import { QueryView, Skeleton } from "~/components/states";
import { useAddresses } from "~/data/queries";
import type { Address } from "~/data/types";
import { t, useI18n } from "~/i18n/translate";
import { usePreferences } from "~/stores/preferences";

export function AddressOptions({ onSelect }: { onSelect?: () => void }) {
  useI18n();
  const addresses = useAddresses();
  const addressId = usePreferences((state) => state.addressId);
  const setAddress = usePreferences((state) => state.setAddress);

  const row = (address: Address) => (
    <OptionRow
      key={address.id}
      type="radio"
      name="address"
      checked={address.id === addressId}
      onChange={() => {
        setAddress(address.id);
        onSelect?.();
      }}
    >
      <span className="block font-medium">{address.label}</span>
      <span className="block text-sm text-muted">{address.line}</span>
    </OptionRow>
  );

  return (
    <QueryView query={addresses} skeleton={<Skeleton className="h-60" />}>
      {(list) => (
        <fieldset>
          <legend className="sr-only">{t("Адрес")}</legend>
          {list.filter((item) => !item.isPlace).map(row)}
          <Disclosure
            title={t("Места в городе")}
            open={list.some((item) => item.isPlace && item.id === addressId)}
          >
            {list.filter((item) => item.isPlace).map(row)}
          </Disclosure>
        </fieldset>
      )}
    </QueryView>
  );
}
