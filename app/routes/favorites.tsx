import { Heart } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { Section } from "~/components/section";
import { EmptyState } from "~/components/states";
import { useProducts, useProviders, useStays, useVenues } from "~/data/queries";
import { VenueCard } from "~/features/food/venue-card";
import { ProviderCard } from "~/features/services/provider-card";
import { ProductCard } from "~/features/shop/product-card";
import { StayCard } from "~/features/stays/stay-card";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";
import { usePreferences } from "~/stores/preferences";

export default function Favorites() {
  useI18n();
  const favorites = usePreferences((state) => state.favorites);
  const venues = useVenues();
  const products = useProducts();
  const providers = useProviders();
  const stays = useStays();
  const isLoading =
    venues.isPending || products.isPending || providers.isPending || stays.isPending;

  const venueCards = venues.data
    ?.filter((item) => favorites.includes(`venue:${item.id}`))
    .map((item) => <VenueCard key={item.id} venue={item} />);
  const productCards = products.data
    ?.filter((item) => favorites.includes(`product:${item.id}`))
    .map((item) => <ProductCard key={item.id} product={item} />);
  const providerCards = providers.data
    ?.filter((item) => favorites.includes(`provider:${item.id}`))
    .map((item) => <ProviderCard key={item.id} provider={item} />);
  const stayCards = stays.data
    ?.filter((item) => favorites.includes(`stay:${item.id}`))
    .map((item) => <StayCard key={item.id} stay={item} />);

  return (
    <Page title={t("Избранное")} backTo="/profile">
      {favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t("Пока ничего нет")}
          text={t("Нажмите на сердце у заведения, товара, мастера или отеля, чтобы сохранить.")}
          action={
            <Button asChild>
              <Link to="/catalog" viewTransition>
                {t("Перейти в каталог")}
              </Link>
            </Button>
          }
        />
      ) : isLoading ? (
        <CardGridSkeleton />
      ) : (
        <>
          <Group title={t("Заведения")} cards={venueCards} />
          <Group title={t("Товары")} cards={productCards} />
          <Group title={t("Услуги")} cards={providerCards} />
          <Group title={t("Отели")} cards={stayCards} />
        </>
      )}
    </Page>
  );
}

function Group({ title, cards = [] }: { title: string; cards?: ReactNode[] }) {
  return cards.length > 0 ? (
    <Section title={title}>
      <CardGrid>{cards}</CardGrid>
    </Section>
  ) : null;
}
