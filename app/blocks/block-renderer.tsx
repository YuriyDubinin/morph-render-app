import { Component, type ComponentType, lazy, type ReactNode } from "react";
import { CollectionBlock } from "~/blocks/collection-block";
import {
  ActiveOrderBlock,
  CategoryChipsBlock,
  PromoCarouselBlock,
  RepeatOrdersBlock,
  SearchEntryBlock,
  ServiceGridBlock,
} from "~/blocks/common-blocks";
import {
  DishListBlock,
  ProductListBlock,
  ProviderListBlock,
  StayListBlock,
  StoreListBlock,
  VenueListBlock,
} from "~/blocks/list-blocks";
import type { Block, BlockType, ScreenLayout } from "~/blocks/types";
import { t, useI18n } from "~/i18n/translate";

/**
 * There is no Suspense around blocks on purpose: navigation is a transition, so the previous
 * screen stays until the block is ready, instead of the neighbours jumping when it appears.
 */
const TripFormBlock = lazy(async () => ({
  default: (await import("~/blocks/stay-blocks")).TripFormBlock,
}));

/** A missing entry is a type error, so a new block type cannot be forgotten here. */
const registry: { [T in BlockType]: ComponentType<{ block: Block<T> }> } = {
  "search-entry": SearchEntryBlock,
  "active-order": ActiveOrderBlock,
  "service-grid": ServiceGridBlock,
  "promo-carousel": PromoCarouselBlock,
  collection: CollectionBlock,
  "category-chips": CategoryChipsBlock,
  "repeat-orders": RepeatOrdersBlock,
  "venue-list": VenueListBlock,
  "product-list": ProductListBlock,
  "provider-list": ProviderListBlock,
  "dish-list": DishListBlock,
  "stay-list": StayListBlock,
  "trip-form": TripFormBlock,
  "store-list": StoreListBlock,
};

function DevNotice({ children }: { children: ReactNode }) {
  return import.meta.env.DEV ? (
    <p className="rounded-xl border border-danger p-4 text-danger">{children}</p>
  ) : null;
}

/** One broken block must not take down the whole screen. */
class BlockBoundary extends Component<
  { blockId: string; children: ReactNode },
  { hasError: boolean }
> {
  override state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  override render() {
    return this.state.hasError ? (
      <DevNotice>{t("Блок «{0}» не удалось показать", this.props.blockId)}</DevNotice>
    ) : (
      this.props.children
    );
  }
}

function BlockView<T extends BlockType>({ block }: { block: Block<T> }) {
  useI18n();
  // Layouts will come from outside, so the type is checked at runtime too.
  if (!Object.hasOwn(registry, block.type)) {
    return <DevNotice>{t("Неизвестный тип блока «{0}»", block.type)}</DevNotice>;
  }

  const BlockComponent: ComponentType<{ block: Block<T> }> = registry[block.type];
  return <BlockComponent block={block} />;
}

export function BlockRenderer({ layout }: { layout: ScreenLayout }) {
  return layout.blocks.map((block) => (
    <BlockBoundary key={block.id} blockId={block.id}>
      <BlockView block={block} />
    </BlockBoundary>
  ));
}
