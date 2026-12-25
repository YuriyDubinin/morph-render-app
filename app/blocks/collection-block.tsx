import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import type { Block } from "~/blocks/types";
import { PhotoBanner } from "~/components/photo-banner";
import { Picture } from "~/components/picture";
import { Skeleton } from "~/components/states";
import { useProducts, useProviders, useStays, useVenues } from "~/data/queries";
import type { Photo, Vertical } from "~/data/types";
import { verticals } from "~/data/verticals";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";

interface Entry {
  key: string;
  href: string;
  title: string;
  text: string;
  tone: Vertical;
  photo: Photo | undefined;
}

type ItemRef = Block<"collection">["props"]["items"][number];

/** Turns references from the layout into rows. Unknown ids are skipped. */
function useEntries(items: ItemRef[]): Entry[] | null {
  useI18n();
  const venues = useVenues().data;
  const products = useProducts().data;
  const providers = useProviders().data;
  const stays = useStays().data;

  if (!(venues && products && providers && stays)) {
    return null;
  }

  return items.flatMap(({ kind, id }): Entry[] => {
    const key = `${kind}:${id}`;

    if (kind === "venue") {
      const venue = venues.find((item) => item.id === id);
      return venue
        ? [
            {
              key,
              href: `/food/${id}`,
              title: venue.name,
              text: t("{0} мин", venue.minutes.join("–")),
              tone: "food",
              photo: venue.photo,
            },
          ]
        : [];
    }
    if (kind === "product") {
      const product = products.find((item) => item.id === id);
      return product
        ? [
            {
              key,
              href: `/shop/product/${id}`,
              title: product.name,
              text: formatPrice(product.price),
              tone: "shop",
              photo: product.photos[0],
            },
          ]
        : [];
    }
    if (kind === "provider") {
      const provider = providers.find((item) => item.id === id);
      return provider
        ? [
            {
              key,
              href: `/services/${id}`,
              title: provider.name,
              text: provider.profession,
              tone: "services",
              photo: provider.photos[0],
            },
          ]
        : [];
    }
    const stay = stays.find((item) => item.id === id);
    return stay
      ? [
          {
            key,
            href: `/stays/${id}`,
            title: stay.name,
            text: stay.location,
            tone: "stays",
            photo: stay.photos[0],
          },
        ]
      : [];
  });
}

export function CollectionBlock({ block }: { block: Block<"collection"> }) {
  const { title, text, tone, photo, items } = block.props;
  const entries = useEntries(items);

  return (
    <section
      aria-label={title}
      className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border lg:grid-cols-2"
    >
      <PhotoBanner
        photo={photo}
        tone={tone}
        sizes="(min-width: 80rem) 38rem, (min-width: 64rem) 50vw, 100vw"
        className="min-h-56 rounded-none"
      >
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="mt-1 max-w-prose text-sm">{text}</p>
      </PhotoBanner>
      {entries ? (
        <ul className="divide-y divide-border self-center px-4">
          {entries.map((entry) => (
            <li key={entry.key}>
              <Link to={entry.href} viewTransition className="flex items-center gap-3 py-3">
                <Picture
                  photo={entry.photo}
                  icon={verticals[entry.tone].icon}
                  tone={entry.tone}
                  ratio="square"
                  sizes="4rem"
                  className="size-16 shrink-0"
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium">{entry.title}</span>
                  <span className="block truncate text-sm text-muted">{entry.text}</span>
                </span>
                <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Skeleton className="m-4 h-64" />
      )}
    </section>
  );
}
