import { useState } from "react";
import { Link } from "react-router";

import { tones } from "~/components/placeholder";
import { QueryView, Skeleton } from "~/components/states";
import { useCategories, useCuisines, useServiceCategories } from "~/data/queries";
import type { Category, Vertical } from "~/data/types";
import { VERTICAL_IDS, verticals } from "~/data/verticals";
import { cn } from "~/lib/cn";
import { Page } from "~/shell/page";

interface CatalogGroup {
  id: string;
  name: string;
  href: string;
  tone: Vertical;
  links: { id: string; name: string; href: string }[];
}

function toGroup(category: Category): CatalogGroup {
  const href = `/shop/category/${category.id}`;
  return {
    id: category.id,
    name: category.name,
    href,
    tone: "shop",
    links: category.subcategories.map((sub) => ({
      id: sub.id,
      name: sub.name,
      href: `${href}?sub=${sub.id}`,
    })),
  };
}

export default function Catalog() {
  const categories = useCategories();
  const cuisines = useCuisines();
  const serviceCategories = useServiceCategories();
  const [activeId, setActiveId] = useState("food");

  return (
    <Page title="Каталог">
      <nav aria-label="Сервисы">
        <ul className="grid grid-cols-4 gap-2 lg:gap-4">
          {VERTICAL_IDS.map((id) => {
            const { name, href, icon: Icon } = verticals[id];
            return (
              <li key={id}>
                <Link
                  to={href}
                  viewTransition
                  className={cn(
                    "flex h-20 flex-col items-center justify-center gap-1 rounded-xl text-sm font-medium",
                    tones[id],
                  )}
                >
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.5} />
                  {name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <QueryView query={categories} skeleton={<Skeleton className="h-96" />}>
        {(list) => {
          const groups: CatalogGroup[] = [
            {
              id: "food",
              name: "Кухни мира",
              href: "/food",
              tone: "food",
              links: (cuisines.data ?? []).map((item) => ({
                ...item,
                href: `/food?cuisine=${item.id}`,
              })),
            },
            {
              id: "services",
              name: "Услуги",
              href: "/services",
              tone: "services",
              links: (serviceCategories.data ?? []).map((item) => ({
                ...item,
                href: `/services?category=${item.id}`,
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
                            className={cn(
                              "flex h-20 items-end rounded-xl p-2 text-xs leading-tight font-medium sm:p-3 sm:text-sm",
                              tones[group.tone],
                            )}
                          >
                            {link.name}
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
