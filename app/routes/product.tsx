import { ShoppingBag, Truck } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { QueryCarousel } from "~/blocks/query-list";
import { Button } from "~/components/button";
import { FavoriteButton } from "~/components/favorite-button";
import { Placeholder } from "~/components/placeholder";
import { Price } from "~/components/price";
import { QuantityStepper } from "~/components/quantity-stepper";
import { RadioChips } from "~/components/radio-chips";
import { Rating } from "~/components/rating";
import { ReviewList } from "~/components/review-list";
import { Section } from "~/components/section";
import { useProduct, useProducts, useStore } from "~/data/queries";
import type { Product, Store } from "~/data/types";
import { productLine } from "~/features/cart/cart";
import { useAddToCart } from "~/features/cart/use-add-to-cart";
import { ProductCard } from "~/features/shop/product-card";
import { StoreRow } from "~/features/shop/store-row";
import { formatPrice } from "~/lib/format";
import { coverStyle } from "~/motion/use-morph";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page, StickyBar } from "~/shell/page";
import { useCart } from "~/stores/cart";

import type { Route } from "./+types/product";

const PHOTOS = [1, 2, 3, 4];

export default function ProductPage({ params }: Route.ComponentProps) {
  const product = useProduct(params.productId);

  return product.data ? (
    <ProductView key={product.data.id} product={product.data} />
  ) : (
    <EntityFallback query={product} backTo="/shop" notFoundTitle="Товар не найден" />
  );
}

function ProductView({ product }: { product: Product }) {
  const store = useStore(product.storeId).data;
  const similar = useProducts((list) =>
    list.filter((item) => item.categoryId === product.categoryId && item.id !== product.id),
  );
  const [photo, setPhoto] = useState(1);
  const [variantId, setVariantId] = useState(
    product.variants.find((variant) => variant.available)?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useAddToCart();
  const navigate = useNavigate();
  const canBuy = product.inStock && store;

  function currentLine(seller: Store) {
    const variant = product.variants.find((item) => item.id === variantId);
    return productLine(seller, product, variant, quantity);
  }

  function buyNow(seller: Store) {
    const line = currentLine(seller);
    useCart.getState().add([line]);
    useCart.getState().selectOnly(line.key);
    void navigate("/checkout?kind=shop", { viewTransition: true });
  }

  const actions = canBuy ? (
    <>
      <Button
        variant="secondary"
        className="flex-1 px-3"
        onClick={() => addToCart([currentLine(store)])}
      >
        В корзину
      </Button>
      <Button className="flex-1 px-3" onClick={() => buyNow(store)}>
        Купить сейчас
      </Button>
    </>
  ) : (
    <Button disabled className="flex-1">
      {product.inStock ? "Загрузка…" : "Нет в наличии"}
    </Button>
  );

  return (
    <Page
      title={product.name}
      backTo="/shop"
      actions={<FavoriteButton id={`product:${product.id}`} name={product.name} />}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10">
        <div>
          <div className="relative">
            <Placeholder
              icon={ShoppingBag}
              tone="shop"
              ratio="square"
              className="rounded-2xl lg:aspect-4/3"
              style={coverStyle(`product-${product.id}`)}
            />
            <span className="absolute right-3 bottom-3 rounded-full bg-canvas px-3 py-1 text-sm">
              Фото {photo} из {PHOTOS.length}
            </span>
          </div>
          <ul className="mt-3 flex gap-2">
            {PHOTOS.map((number) => (
              <li key={number}>
                <button
                  type="button"
                  aria-label={`Показать фото ${number}`}
                  aria-pressed={number === photo}
                  onClick={() => setPhoto(number)}
                  className="block w-16 rounded-xl border-2 border-transparent aria-pressed:border-accent"
                >
                  <Placeholder icon={ShoppingBag} tone="shop" ratio="square" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-5 self-start lg:sticky lg:top-[calc(var(--bar)+1.5rem)] lg:rounded-2xl lg:border lg:border-border lg:p-6">
          {/* The bar shows the title in one line; here phones get the full text. */}
          <p className="text-xl font-semibold lg:hidden">{product.name}</p>
          <Price amount={product.price} oldAmount={product.oldPrice} className="text-2xl" />
          <Rating value={product.rating} reviews={product.reviews} />
          {product.variants.length > 0 ? (
            <RadioChips
              label="Вариант"
              options={product.variants.map((variant) => ({
                value: variant.id,
                label: variant.name,
                disabled: !variant.available,
              }))}
              value={variantId}
              onChange={setVariantId}
            />
          ) : null}
          <div className="flex items-center gap-3">
            <span className="font-semibold">Количество</span>
            <QuantityStepper label={product.name} value={quantity} onChange={setQuantity} />
          </div>
          {store ? (
            <p className="flex gap-3 text-sm">
              <Truck aria-hidden="true" className="size-5 shrink-0 text-muted" />
              <span>
                Доставка {formatPrice(store.deliveryFee)}, бесплатно от{" "}
                {formatPrice(store.freeDeliveryFrom)}
              </span>
            </p>
          ) : null}
          <div className="hidden gap-3 lg:flex">{actions}</div>
        </div>
      </div>
      {store ? <StoreRow store={store} /> : null}
      <Section title="Описание">
        <p className="max-w-prose text-muted">{product.description}</p>
      </Section>
      <ReviewList />
      <QueryCarousel
        title="Похожие товары"
        query={similar}
        itemClass="w-40 lg:w-52"
        skeletonRatio="aspect-square"
      >
        {(item) => <ProductCard product={item} />}
      </QueryCarousel>
      <StickyBar>{actions}</StickyBar>
    </Page>
  );
}
