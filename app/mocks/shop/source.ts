export const COLORS = ["Графит", "Молочный", "Синий"];
export const CLOTHES_SIZES = ["S", "M", "L", "XL"];
export const SHOE_SIZES = ["38", "40", "42", "44"];

/** Prices are in roubles here, the rest of the app counts in kopecks. */
export interface ProductSource {
  /** Photos are named after it: "product-p1", "product-p1-1". */
  id: string;
  name: string;
  subcategoryId: string;
  storeId: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  variants?: string[];
  isSoldOut?: boolean;
  /** Brands and models are intentionally absent. */
  description: string;
  specs: [name: string, value: string][];
}
