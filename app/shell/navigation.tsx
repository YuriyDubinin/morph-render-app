import {
  Heart,
  House,
  LayoutGrid,
  type LucideIcon,
  MessageCircle,
  ReceiptText,
  User,
} from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";
import { Counter } from "~/components/counter";
import { iconButtonClass } from "~/components/icon-button";
import { useConversations, useOrders } from "~/data/queries";
import { VERTICAL_IDS, verticals } from "~/data/verticals";
import { SearchForm } from "~/features/search/search-form";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { isLivePath } from "~/scene/use-scene-commands";
import { AddressButton } from "~/shell/address-button";
import { CartButton } from "~/shell/cart-button";
import { LocaleButton } from "~/shell/locale-button";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  count: number;
}

function useNavItems(): Record<"home" | "catalog" | "orders" | "messages" | "profile", NavItem> {
  useI18n();
  const orders = useOrders();
  const conversations = useConversations();
  const activeOrders = orders.data?.filter((order) => order.state === "active").length ?? 0;
  const unread = conversations.data?.reduce((sum, item) => sum + item.unread, 0) ?? 0;

  return {
    home: { to: "/", label: t("Главная"), icon: House, count: 0 },
    catalog: { to: "/catalog", label: t("Каталог"), icon: LayoutGrid, count: 0 },
    orders: { to: "/orders", label: t("Заказы"), icon: ReceiptText, count: activeOrders },
    messages: { to: "/messages", label: t("Сообщения"), icon: MessageCircle, count: unread },
    profile: { to: "/profile", label: t("Профиль"), icon: User, count: 0 },
  };
}

function accessibleLabel({ label, count }: NavItem): string {
  return count > 0 ? t("{0}, новых: {1}", label, count) : label;
}

export function BottomNav() {
  useI18n();
  const items = Object.values(useNavItems());

  return (
    <nav
      data-bottom-bar="nav"
      aria-label={t("Основные разделы")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-canvas pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-xl">
        {items.map((item) => (
          <li key={item.to} className="min-w-0 flex-1">
            <NavLink
              to={item.to}
              end={item.to === "/"}
              viewTransition
              aria-label={accessibleLabel(item)}
              className="flex h-full flex-col items-center justify-center gap-1 text-xs font-medium text-muted -outline-offset-2 aria-[current=page]:text-accent"
            >
              <span className="relative">
                <item.icon aria-hidden="true" className="size-6" />
                <Counter value={item.count} className="-top-1.5 -right-3" />
              </span>
              <span className="max-w-full truncate">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function sectionClass({ isActive }: { isActive: boolean }) {
  return cn(
    "flex h-11 items-center border-b-2 font-medium -outline-offset-2",
    isActive ? "border-accent text-foreground" : "border-transparent text-muted",
  );
}

export function DesktopHeader() {
  useI18n();
  const { orders, messages, profile } = useNavItems();
  const { pathname } = useLocation();
  // The search page has its own field; on the home page and live screens there is Yuka's line.
  const hasOwnField = pathname === "/" || pathname === "/search" || isLivePath(pathname);
  const favorites: NavItem = { to: "/favorites", label: t("Избранное"), icon: Heart, count: 0 };

  return (
    <header className="sticky top-0 z-30 hidden h-(--bar) border-b border-border bg-canvas lg:block">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-8">
        <Link
          to="/"
          viewTransition
          className="flex min-h-11 items-center text-xl font-bold tracking-tight"
        >
          MorphRender
        </Link>
        <AddressButton className="max-w-56" />
        <div className="min-w-0 flex-1">{hasOwnField ? null : <SearchForm />}</div>
        <nav aria-label={t("Личные разделы")} className="flex items-center">
          {[orders, messages, favorites, profile].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              viewTransition
              aria-label={accessibleLabel(item)}
              title={item.label}
              className={cn(iconButtonClass, "aria-[current=page]:text-accent")}
            >
              <item.icon aria-hidden="true" />
              <Counter value={item.count} />
            </NavLink>
          ))}
          <LocaleButton className="mx-2" />
          <CartButton />
        </nav>
      </div>
      <nav aria-label={t("Основные разделы")} className="mx-auto max-w-7xl px-8">
        <ul className="flex gap-6">
          <li>
            <NavLink to="/" end viewTransition className={sectionClass}>
              {t("Главная")}
            </NavLink>
          </li>
          {VERTICAL_IDS.map((id) => (
            <li key={id}>
              <NavLink to={verticals[id].href} viewTransition className={sectionClass}>
                {t(verticals[id].name)}
              </NavLink>
            </li>
          ))}
          <li>
            <NavLink to="/catalog" viewTransition className={sectionClass}>
              {t("Каталог")}
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
