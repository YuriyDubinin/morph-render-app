import { ShoppingBag } from "lucide-react";
import { Badge } from "~/components/badge";
import { Card } from "~/components/card";
import { Price } from "~/components/price";
import { Rating } from "~/components/rating";
import type { Product } from "~/data/types";
import { t, useI18n } from "~/i18n/translate";

export function ProductCard({ product }: { product: Product }) {
  useI18n();
  return (
    <Card
      to={`/shop/product/${product.id}`}
      id={`product:${product.id}`}
      photo={product.photos[0]}
      title={product.name}
      tone="shop"
      icon={ShoppingBag}
      ratio="square"
      badge={product.inStock ? null : <Badge>{t("Нет в наличии")}</Badge>}
    >
      <Price amount={product.price} oldAmount={product.oldPrice} />
      <Rating value={product.rating} reviews={product.reviews} />
    </Card>
  );
}
