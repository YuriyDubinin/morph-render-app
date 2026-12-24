import {
  Bell,
  ChevronRight,
  CircleQuestionMark,
  CreditCard,
  Heart,
  Image,
  Languages,
  type LucideIcon,
  MapPin,
  ReceiptText,
  User,
} from "lucide-react";
import { Link } from "react-router";
import { Button } from "~/components/button";
import { useAddress, usePaymentMethods } from "~/data/queries";
import { currencies } from "~/i18n/currencies";
import { languages } from "~/i18n/languages";
import { t, useI18n } from "~/i18n/translate";
import { useLocaleSheet } from "~/shell/locale-button";
import { Page } from "~/shell/page";
import { useLocale } from "~/stores/locale";
import { usePreferences } from "~/stores/preferences";
import { showSoon } from "~/stores/toast";

const rowClass =
  "flex min-h-16 w-full items-center gap-4 px-4 text-left -outline-offset-2 transition-opacity hover:opacity-80";

export default function Profile() {
  useI18n();
  const address = useAddress(usePreferences((state) => state.addressId)).data;
  const paymentId = usePreferences((state) => state.paymentId);
  const payment = usePaymentMethods().data?.find((method) => method.id === paymentId);
  const { language, currency } = useLocale();
  const localeSheet = useLocaleSheet();
  const favorites = usePreferences((state) => state.favorites.length);

  return (
    <Page title={t("Профиль")} className="max-w-3xl">
      <div className="flex items-center gap-4 rounded-2xl bg-surface p-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-canvas">
          <User aria-hidden="true" className="size-7" strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold">{t("Гость")}</p>
          <p className="text-sm text-muted">{t("Вход появится позже")}</p>
        </div>
        <Button variant="secondary" className="bg-canvas px-3" onClick={showSoon}>
          {t("Войти")}
        </Button>
      </div>
      <ul className="divide-y divide-border rounded-2xl border border-border">
        <LinkRow to="/orders" icon={ReceiptText} title={t("Мои заказы")} />
        <LinkRow
          to="/favorites"
          icon={Heart}
          title={t("Избранное")}
          text={favorites > 0 ? String(favorites) : undefined}
        />
        <LinkRow to="/profile/addresses" icon={MapPin} title={t("Адреса")} text={address?.line} />
        <LinkRow
          to="/profile/payments"
          icon={CreditCard}
          title={t("Способы оплаты")}
          text={payment?.name}
        />
        <li>
          <button
            type="button"
            onClick={localeSheet.open}
            aria-haspopup="dialog"
            className={rowClass}
          >
            <RowContent
              icon={Languages}
              title={t("Язык и валюта")}
              text={`${languages[language].name} · ${t(currencies[currency].name)}, ${currencies[currency].symbol}`}
            />
          </button>
        </li>
        <li>
          <button type="button" onClick={showSoon} className={rowClass}>
            <RowContent icon={Bell} title={t("Уведомления")} />
          </button>
        </li>
        <LinkRow to="/messages/support" icon={CircleQuestionMark} title={t("Помощь")} />
        <LinkRow to="/credits" icon={Image} title={t("Авторы фотографий")} />
      </ul>
      {localeSheet.sheet}
    </Page>
  );
}

interface RowProps {
  icon: LucideIcon;
  title: string;
  text?: string;
}

function LinkRow({ to, ...row }: RowProps & { to: string }) {
  return (
    <li>
      <Link to={to} viewTransition className={rowClass}>
        <RowContent {...row} />
      </Link>
    </li>
  );
}

function RowContent({ icon: Icon, title, text }: RowProps) {
  return (
    <>
      <Icon aria-hidden="true" className="size-6 shrink-0 text-muted" strokeWidth={1.75} />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {text ? <span className="block truncate text-sm text-muted">{text}</span> : null}
      </span>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
    </>
  );
}
