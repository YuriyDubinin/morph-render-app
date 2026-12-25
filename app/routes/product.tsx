import { ShoppingBag, Truck } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { QueryCarousel } from "~/blocks/query-list";
import { Button } from "~/components/button";
import { FavoriteButton } from "~/components/favorite-button";
import { Gallery } from "~/components/gallery";
import { Picture } from "~/components/picture";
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
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";
import { coverStyle } from "~/motion/use-morph";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page, StickyBar } from "~/shell/page";
import { useCart } from "~/stores/cart";

import type { Route } from "./+types/product";

export default function ProductPage({ params }: Route.ComponentProps) {
  useI18n();
  const product = useProduct(params.productId);

  return product.data ? (
    <ProductView key={product.data.id} product={product.data} />
  ) : (
    <EntityFallback query={product} backTo="/shop" notFoundTitle={t("Товар не найден")} />
  );
}

function ProductView({ product }: { product: Product }) {
  useI18n();
  const store = useStore(product.storeId).data;
  const similar = useProducts((list) =>
    list.filter((item) => item.categoryId === product.categoryId && item.id !== product.id),
  );
  const [variantId, setVariantId] = useState(
    product.variants.find((variant) => variant.available)?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useAddToCart();
  const navigate = useNavigate();
  const [cover, ...otherPhotos] = product.photos;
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
        {t("В корзину")}
      </Button>
      <Button className="flex-1 px-3" onClick={() => buyNow(store)}>
        {t("Купить сейчас")}
      </Button>
    </>
  ) : (
    <Button disabled className="flex-1">
      {product.inStock ? t("Загрузка…") : t("Нет в наличии")}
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
          <Picture
            photo={cover}
            icon={ShoppingBag}
            tone="shop"
            ratio="square"
            sizes="(min-width: 64rem) 50rem, 100vw"
            priority
            className="rounded-2xl lg:aspect-4/3"
            style={coverStyle(`product-${product.id}`)}
          />
          {otherPhotos.length > 0 ? (
            <div className="mt-3">
              <Gallery
                title={product.name}
                photos={product.photos}
                icon={ShoppingBag}
                tone="shop"
              />
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-5 self-start lg:sticky lg:top-[calc(var(--bar)+1.5rem)] lg:rounded-2xl lg:border lg:border-border lg:p-6">
          {/* The bar shows the title in one line; here phones get the full text. */}
          <p className="text-xl font-semibold lg:hidden">{product.name}</p>
          <Price amount={product.price} oldAmount={product.oldPrice} className="text-2xl" />
          <Rating value={product.rating} reviews={product.reviews} />
          {product.variants.length > 0 ? (
            <RadioChips
              label={t("Вариант")}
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
            <span className="font-semibold">{t("Количество")}</span>
            <QuantityStepper label={product.name} value={quantity} onChange={setQuantity} />
          </div>
          {store ? (
            <p className="flex gap-3 text-sm">
              <Truck aria-hidden="true" className="size-5 shrink-0 text-muted" />
              <span>
                {t(
                  "Доставка {0}, бесплатно от {1}",
                  formatPrice(store.deliveryFee),
                  formatPrice(store.freeDeliveryFrom),
                )}
              </span>
            </p>
          ) : null}
          <div className="hidden gap-3 lg:flex">{actions}</div>
        </div>
      </div>
      {store ? <StoreRow store={store} /> : null}
      <Section title={t("Описание")}>
        <p className="max-w-prose">{product.description}</p>
        <dl className="mt-4 max-w-2xl divide-y divide-border">
          {product.specs.map((spec) => (
            <div key={spec.name} className="flex justify-between gap-4 py-3">
              <dt className="text-muted">{spec.name}</dt>
              <dd className="text-right font-medium">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <ReviewList topic="product" subject={product.categoryId} id={product.id} />
      <QueryCarousel
        title={t("Похожие товары")}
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
