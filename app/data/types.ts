import type { CartLine } from "~/features/cart/cart";

/** The services of the app. */
export type Vertical = "taxi" | "food" | "shop" | "services" | "stays";

/** All money amounts are integers in minor units, see app/lib/format.ts. */
export type Money = number;

/** A photo prepared by scripts/images.mjs. Files are named `${src}-${width}.avif` and `.webp`. */
export interface Photo {
  src: string;
  width: number;
  height: number;
  /** Prepared widths, ascending. */
  widths: number[];
  /** Average color, visible until the photo loads. */
  color: string;
}

export interface PhotoCredit {
  id: string;
  title: string;
  author: string;
  page: string;
  license: string;
  licenseUrl: string;
  downloadedAt: string;
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Address {
  id: string;
  label: string;
  line: string;
  point: GeoPoint;
  /** A place in the city, not one of the user's own addresses. */
  isPlace?: boolean;
}

export interface Option {
  id: string;
  name: string;
}

export interface PhotoOption extends Option {
  photo?: Photo;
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
  about: string;
  hours: string;
  photo?: Photo;
  /** Set for venues that sell ready-made daily rations. */
  hasCalorieCalculator: boolean;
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
  /** Human readable, like "420 г" or "300 мл". */
  weight: string;
  kcal: number;
  allergens: string[];
  photo?: Photo;
  /** What the sizes mean for this dish: portion size or number of days. */
  sizeLabel: string;
  /** Surcharges on top of the base price. */
  sizes: PricedOption[];
  extras: PricedOption[];
}

/** A dish together with the venue that serves it, for lists that mix venues. */
export interface MenuItem {
  id: string;
  venueId: string;
  venueName: string;
  dish: Dish;
}

export interface Category extends PhotoOption {
  subcategories: PhotoOption[];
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
  specs: { name: string; value: string }[];
  /** The first photo is the cover. */
  photos: Photo[];
  variants: ProductVariant[];
}

export interface Store extends Option {
  rating: number;
  reviews: number;
  description: string;
  deliveryFee: Money;
  freeDeliveryFrom: Money;
  photo?: Photo;
}

export interface ProviderService extends PricedOption {
  minutes: number;
  /** Heading the service is listed under. */
  group?: string;
  /** What is included. */
  note?: string;
}

export interface GlazingType extends Option {
  description: string;
  /** Price per square meter; a missing kind is not offered for this type. */
  prices: { cold?: Money; warm?: Money };
  facts: { name: string; value: string }[];
}

export interface GlazingFinish extends Option {
  /** Price per square meter of glazing. */
  price: Money;
}

export interface GlazingCatalog {
  types: GlazingType[];
  finishes: GlazingFinish[];
}

export interface ServiceProvider extends Option {
  profession: string;
  categoryId: string;
  rating: number;
  reviews: number;
  about: string;
  hours: string;
  /** Set when clients come to the provider; otherwise the visit is at the client's address. */
  address?: string;
  features: string[];
  /** The first photo is the cover, the rest is a gallery of works. */
  photos: Photo[];
  /** Exactly one of these is booked. */
  services: ProviderService[];
  /** Any number of these can be added to the booked service. */
  extras: ProviderService[];
  glazing?: GlazingCatalog;
}

export interface Room extends Option {
  guests: number;
  beds: string;
  /** Square meters. */
  area: number;
  /** Per night. */
  price: Money;
  features: string[];
  photo?: Photo;
}

export interface Stay extends Option {
  /** Kind of place, for example "sea". */
  placeId: string;
  location: string;
  rating: number;
  reviews: number;
  about: string;
  amenities: string[];
  photos: Photo[];
  rooms: Room[];
  checkInFrom: string;
  checkOutUntil: string;
  rules: string[];
  /** Free cancellation ends this many days before check-in. */
  freeCancelDays: number;
  point: GeoPoint;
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
  /** Absent for the usual cars; the rest is folded under a heading of its purpose. */
  group?: "special" | "other";
  /** The price is not for the whole ride: per hour, or only the beginning of it. */
  pricing?: "hour" | "from";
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
  photo?: Photo;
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
  /** ISO date, the last day of free cancellation. Only bookings that allow it have one. */
  cancelUntil?: string;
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
