import { OptionRow } from "~/components/option-row";
import { QueryView, Skeleton } from "~/components/states";
import { useAddresses } from "~/data/queries";
import { t, useI18n } from "~/i18n/translate";
import { usePreferences } from "~/stores/preferences";

export function AddressOptions({ onSelect }: { onSelect?: () => void }) {
  useI18n();
  const addresses = useAddresses();
  const addressId = usePreferences((state) => state.addressId);
  const setAddress = usePreferences((state) => state.setAddress);

  return (
    <QueryView query={addresses} skeleton={<Skeleton className="h-60" />}>
      {(list) => (
        <fieldset>
          <legend className="sr-only">{t("Адрес")}</legend>
          {list.map((address) => (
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
          ))}
        </fieldset>
      )}
    </QueryView>
  );
}
