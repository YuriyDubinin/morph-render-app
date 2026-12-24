import type { CartLine } from "~/features/cart/cart";

/** The four services of the app. */
export type Vertical = "taxi" | "food" | "shop" | "services";

/** All money amounts are integers in minor units, see app/lib/format.ts. */
export type Money = number;

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Address {
  id: string;
  label: string;
  line: string;
  point: GeoPoint;
}

export interface Option {
  id: string;
  name: string;
}

export interface Venue {
  id: string;
  name: string;
  cuisineId: string;
  rating: number;
  reviews: number;
  /** Delivery time range in minutes. */
  minutes: [number, number];
  deliveryFee: Money;
  minOrder: Money;
}

export interface PricedOption extends Option {
  price: Money;
}

export interface Dish {
  id: string;
  section: string;
  name: string;
  description: string;
  price: Money;
  /** Surcharges on top of the base price. */
  sizes: PricedOption[];
  extras: PricedOption[];
}

export interface Category extends Option {
  subcategories: Option[];
}

export interface ProductVariant extends Option {
  available: boolean;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  subcategoryId: string;
  storeId: string;
  price: Money;
  oldPrice?: Money;
  rating: number;
  reviews: number;
  inStock: boolean;
  description: string;
  variants: ProductVariant[];
}

export interface Store extends Option {
  rating: number;
  reviews: number;
  description: string;
  deliveryFee: Money;
  freeDeliveryFrom: Money;
}

export interface ProviderService extends PricedOption {
  minutes: number;
}

export interface ServiceProvider extends Option {
  profession: string;
  categoryId: string;
  rating: number;
  reviews: number;
  about: string;
  services: ProviderService[];
}

export interface ScheduleDay {
  /** ISO date of the day. */
  date: string;
  slots: { time: string; available: boolean }[];
}

export interface RideOption extends PricedOption {
  description: string;
  seats: number;
  /** Minutes until the car arrives. */
  eta: number;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
}

export interface OrderItem {
  id: string;
  title: string;
  details: string;
  quantity: number;
  price: Money;
}

export interface Order {
  id: string;
  kind: Vertical;
  title: string;
  state: "active" | "completed" | "cancelled";
  /** Index of the current step in ORDER_STEPS[kind]. */
  step: number;
  createdAt: string;
  items: OrderItem[];
  total: Money;
  address: string;
  payment: string;
  comment: string;
  /** Page where the same thing can be ordered again. */
  repeatHref: string;
  /** Present for cart orders, so "repeat" can refill the cart. */
  lines: CartLine[];
}

export type NewOrder = Omit<Order, "id" | "createdAt">;

export interface Message {
  id: string;
  own: boolean;
  text: string;
  time: string;
}

export interface Conversation {
  id: string;
  name: string;
  role: string;
  unread: number;
  messages: Message[];
}
