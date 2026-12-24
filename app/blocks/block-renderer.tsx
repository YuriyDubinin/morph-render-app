import { Component, type ComponentType, type ReactNode } from "react";

import {
  ActiveOrderBlock,
  CategoryChipsBlock,
  CountdownPromoBlock,
  PromoCarouselBlock,
  RepeatOrdersBlock,
  SearchEntryBlock,
  ServiceGridBlock,
} from "~/blocks/common-blocks";
import {
  ProductListBlock,
  ProviderListBlock,
  StoreListBlock,
  VenueListBlock,
} from "~/blocks/list-blocks";
import type { Block, BlockType, ScreenLayout } from "~/blocks/types";

/** A missing entry is a type error, so a new block type cannot be forgotten here. */
const registry: { [T in BlockType]: ComponentType<{ block: Block<T> }> } = {
  "search-entry": SearchEntryBlock,
  "active-order": ActiveOrderBlock,
  "service-grid": ServiceGridBlock,
  "promo-carousel": PromoCarouselBlock,
  "countdown-promo": CountdownPromoBlock,
  "category-chips": CategoryChipsBlock,
  "repeat-orders": RepeatOrdersBlock,
  "venue-list": VenueListBlock,
  "product-list": ProductListBlock,
  "provider-list": ProviderListBlock,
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
      <DevNotice>Блок «{this.props.blockId}» не удалось показать</DevNotice>
    ) : (
      this.props.children
    );
  }
}

function BlockView<T extends BlockType>({ block }: { block: Block<T> }) {
  // Layouts will come from outside, so the type is checked at runtime too.
  if (!Object.hasOwn(registry, block.type)) {
    return <DevNotice>Неизвестный тип блока «{block.type}»</DevNotice>;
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
