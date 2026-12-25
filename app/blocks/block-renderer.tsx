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
import type { Block, BlockType } from "~/blocks/types";
import { findBlockProblem } from "~/blocks/validate";
import { t, useI18n } from "~/i18n/translate";

/**
 * There is no Suspense around blocks on purpose: navigation is a transition, so the previous
 * screen stays until the block is ready, instead of the neighbours jumping when it appears.
 */
const TripFormBlock = lazy(async () => ({
  default: (await import("~/blocks/stay-blocks")).TripFormBlock,
}));

type LiveBlocks = typeof import("~/blocks/live");

let liveBlocks: LiveBlocks | null = null;

/**
 * The live screen loads its blocks together with the page. Without this every new block would
 * still wait for its own promise, and React shows such parts at least 300 ms apart.
 */
export function provideLiveBlocks(blocks: LiveBlocks) {
  liveBlocks = blocks;
}

/** Only the live screen has these, so other screens do not load them. */
function live<T extends BlockType>(name: keyof LiveBlocks) {
  type LiveBlock = ComponentType<{ block: Block<T> }>;
  const Later = lazy(async () => ({
    default: (await import("~/blocks/live"))[name] as LiveBlock,
  }));
  return ({ block }: { block: Block<T> }) => {
    const Ready = (liveBlocks?.[name] as LiveBlock | undefined) ?? Later;
    return <Ready block={block} />;
  };
}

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
  picks: live("PicksBlock"),
  "best-match": live("BestMatchBlock"),
  compare: live("CompareBlock"),
  "menu-picks": live("MenuPicksBlock"),
  booking: live("BookingBlock"),
  "stay-offer": live("StayOfferBlock"),
  ride: live("RideBlock"),
  "cart-summary": live("CartSummaryBlock"),
  shortcuts: live("ShortcutsBlock"),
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
  // Layouts can come from outside, so a description is checked at runtime too.
  const problem = findBlockProblem(block);
  if (problem) {
    return <DevNotice>{problem}</DevNotice>;
  }

  const BlockComponent: ComponentType<{ block: Block<T> }> = registry[block.type];
  return <BlockComponent block={block} />;
}

/** One block with its protection, for screens that place the blocks themselves. */
export function BlockItem({ block }: { block: Block }) {
  return (
    <BlockBoundary blockId={block.id}>
      <BlockView block={block} />
    </BlockBoundary>
  );
}

export function BlockRenderer({ layout }: { layout: { blocks: Block[] } }) {
  return layout.blocks.map((block) => <BlockItem key={block.id} block={block} />);
}
