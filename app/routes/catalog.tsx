import { useState } from "react";
import { Link } from "react-router";
import { Picture } from "~/components/picture";
import { ServiceTile } from "~/components/service-tile";
import { QueryView, Skeleton } from "~/components/states";
import { useCategories, useCuisines, usePlaces, useServiceCategories } from "~/data/queries";
import type { Category, PhotoOption, Vertical } from "~/data/types";
import { VERTICAL_IDS, verticals } from "~/data/verticals";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { Page } from "~/shell/page";

interface CatalogGroup {
  id: string;
  name: string;
  href: string;
  tone: Vertical;
  links: (PhotoOption & { href: string })[];
}

function toGroup(category: Category): CatalogGroup {
  const href = `/shop/category/${category.id}`;
  return {
    id: category.id,
    name: category.name,
    href,
    tone: "shop",
    links: category.subcategories.map((sub) => ({
      ...sub,
      href: `${href}?sub=${sub.id}`,
    })),
  };
}

export default function Catalog() {
  useI18n();
  const categories = useCategories();
  const cuisines = useCuisines();
  const serviceCategories = useServiceCategories();
  const places = usePlaces();
  const [activeId, setActiveId] = useState("food");

  return (
    <Page title={t("Каталог")}>
      <nav aria-label={t("Сервисы")}>
        <ul className="grid grid-cols-5 gap-2 lg:gap-4">
          {VERTICAL_IDS.map((id) => (
            <li key={id}>
              <ServiceTile id={id} size="mini" />
            </li>
          ))}
        </ul>
      </nav>
      <QueryView query={categories} skeleton={<Skeleton className="h-96" />}>
        {(list) => {
          const groups: CatalogGroup[] = [
            {
              id: "food",
              name: t("Кухни мира"),
              href: "/food",
              tone: "food",
              links: (cuisines.data ?? []).map((item) => ({
                ...item,
                href: `/food?cuisine=${item.id}`,
              })),
            },
            {
              id: "services",
              name: t("Услуги"),
              href: "/services",
              tone: "services",
              links: (serviceCategories.data ?? []).map((item) => ({
                ...item,
                href: `/services?category=${item.id}`,
              })),
            },
            {
              id: "stays",
              name: t("Отели"),
              href: "/stays",
              tone: "stays",
              links: (places.data ?? []).map((item) => ({
                ...item,
                href: `/stays?place=${item.id}`,
              })),
            },
            ...list.map(toGroup),
          ];

          return (
            <div className="flex gap-4 lg:block">
              {/* Phones: category rail on the left, one open group on the right. */}
              <ul className="w-28 shrink-0 lg:hidden">
                {groups.map((group) => (
                  <li key={group.id}>
                    <button
                      type="button"
                      aria-pressed={group.id === activeId}
                      onClick={() => setActiveId(group.id)}
                      className="min-h-14 w-full rounded-lg px-2 text-left text-sm text-muted aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-foreground"
                    >
                      {group.name}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="min-w-0 flex-1 lg:grid lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8">
                {groups.map((group) => (
                  <section
                    key={group.id}
                    aria-labelledby={`group-${group.id}`}
                    className={cn("lg:block", group.id !== activeId && "hidden")}
                  >
                    <h2 id={`group-${group.id}`} className="mb-3 font-bold">
                      <Link
                        to={group.href}
                        viewTransition
                        className="inline-flex min-h-11 items-center"
                      >
                        {group.name}
                      </Link>
                    </h2>
                    <ul className="grid grid-cols-2 gap-2">
                      {group.links.map((link) => (
                        <li key={link.id}>
                          <Link
                            to={link.href}
                            viewTransition
                            className="block rounded-xl text-xs leading-tight font-medium sm:text-sm"
                          >
                            <Picture
                              photo={link.photo}
                              icon={verticals[group.tone].icon}
                              tone={group.tone}
                              sizes="(min-width: 80rem) 9rem, (min-width: 64rem) 11vw, 32vw"
                              className="mb-1.5"
                            />
                            <span className="block min-h-[2lh]">{link.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
          );
        }}
      </QueryView>
    </Page>
  );
}
