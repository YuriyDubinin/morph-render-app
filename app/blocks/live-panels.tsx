import {
  ChevronRight,
  CreditCard,
  Heart,
  Image,
  LayoutGrid,
  type LucideIcon,
  MapPin,
  MessageCircle,
  Plus,
  ReceiptText,
  ShoppingCart,
  User,
  UtensilsCrossed,
} from "lucide-react";
import { Link } from "react-router";
import { useDishSheet } from "~/blocks/live-best-match";
import type { Block, ShortcutId } from "~/blocks/types";
import { Button } from "~/components/button";
import { IconButton } from "~/components/icon-button";
import { Picture } from "~/components/picture";
import { Section } from "~/components/section";
import { EmptyState, QueryView, Skeleton } from "~/components/states";
import { useMenu, useVenue } from "~/data/queries";
import { cartTotals, checkoutLines } from "~/features/cart/cart";
import { LineRow } from "~/features/cart/line-row";
import { TotalsList } from "~/features/cart/totals-list";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";
import { useCart, useCartLines } from "~/stores/cart";

/** Dishes of one venue that can be ordered together, without opening its page. */
export function MenuPicksBlock({ block }: { block: Block<"menu-picks"> }) {
  useI18n();
  const { venueId, dishIds } = block.props;
  const venue = useVenue(venueId).data;
  const menu = useMenu(venueId);
  const { open, sheet } = useDishSheet(venueId);

  if (!venue) {
    return venue === null ? null : <Skeleton className="h-64" />;
  }

  return (
    <Section title={t("Меню: {0}", venue.name)} moreHref={`/food/${venueId}`}>
      <QueryView query={menu} skeleton={<Skeleton className="h-64" />}>
        {(dishes) => (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dishIds.flatMap((id) => {
              const dish = dishes.find((item) => item.id === id);
              return dish ? (
                <li
                  key={id}
                  className="flex items-center gap-3 rounded-2xl border border-border p-2"
                >
                  <Picture
                    photo={dish.photo}
                    icon={UtensilsCrossed}
                    tone="food"
                    ratio="square"
                    sizes="4rem"
                    className="size-16 shrink-0"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-medium">{dish.name}</span>
                    <span className="block text-sm font-semibold">{formatPrice(dish.price)}</span>
                  </span>
                  <IconButton
                    label={t("Добавить: {0}", dish.name)}
                    icon={<Plus />}
                    onClick={() => open(dish)}
                    className="bg-surface"
                  />
                </li>
              ) : (
                []
              );
            })}
          </ul>
        )}
      </QueryView>
      {sheet}
    </Section>
  );
}

export function CartSummaryBlock(_: { block: Block<"cart-summary"> }) {
  useI18n();
  const lines = useCartLines();
  const promoCode = useCart((state) => state.promoCode);

  if (lines.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title={t("В корзине пусто")}
        text={t("Добавьте блюда или товары, и они появятся здесь.")}
      />
    );
  }

  const chosen = [...checkoutLines(lines, "food"), ...checkoutLines(lines, "shop")];

  return (
    <Section title={t("В корзине")}>
      <div className="grid gap-4 rounded-3xl border border-border p-4 md:grid-cols-2 md:gap-8 md:p-6">
        <ul className="divide-y divide-border">
          {lines.map((line) => (
            <LineRow key={line.key} line={line} />
          ))}
        </ul>
        <div className="flex flex-col gap-4 self-start rounded-2xl bg-surface p-4">
          <TotalsList totals={cartTotals(chosen, promoCode)} />
          <Button asChild className="w-full">
            <Link to="/cart" viewTransition>
              {t("Перейти к оформлению")}
            </Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}

const SHORTCUTS: Record<ShortcutId, { href: string; name: string; icon: LucideIcon }> = {
  catalog: { href: "/catalog", name: "Каталог", icon: LayoutGrid },
  cart: { href: "/cart", name: "Корзина", icon: ShoppingCart },
  orders: { href: "/orders", name: "Заказы", icon: ReceiptText },
  messages: { href: "/messages", name: "Сообщения", icon: MessageCircle },
  favorites: { href: "/favorites", name: "Избранное", icon: Heart },
  profile: { href: "/profile", name: "Профиль", icon: User },
  addresses: { href: "/profile/addresses", name: "Мои адреса", icon: MapPin },
  payments: { href: "/profile/payments", name: "Способы оплаты", icon: CreditCard },
  credits: { href: "/credits", name: "Авторы фотографий", icon: Image },
};

/** Doors to the screens that stay ordinary pages. */
export function ShortcutsBlock({ block }: { block: Block<"shortcuts"> }) {
  useI18n();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {block.props.screens.map((id) => {
        const { href, name, icon: Icon } = SHORTCUTS[id];
        return (
          <li key={id}>
            <Link
              to={href}
              viewTransition
              className="flex min-h-18 items-center gap-4 rounded-2xl border border-border px-5 text-lg font-semibold"
            >
              <Icon aria-hidden="true" className="size-6 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">{t("Открыть: {0}", t(name))}</span>
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
