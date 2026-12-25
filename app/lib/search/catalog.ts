import type {
  Address,
  Category,
  MenuItem,
  Money,
  PhotoOption,
  Product,
  ServiceProvider,
  Stay,
  Store,
  Venue,
  Vertical,
} from "~/data/types";
import { amenities } from "~/features/stays/amenities";

/** Everything the search looks through. */
export interface Catalog {
  venues: Venue[];
  cuisines: PhotoOption[];
  dishes: MenuItem[];
  products: Product[];
  categories: Category[];
  stores: Store[];
  providers: ServiceProvider[];
  serviceCategories: PhotoOption[];
  stays: Stay[];
  places: PhotoOption[];
  addresses: Address[];
}

export type EntityKind = "venue" | "dish" | "product" | "store" | "provider" | "stay" | "address";

/** Something with its own price inside: a service of a master or a hotel room. */
export interface Offer {
  id: string;
  name: string;
  price: Money;
  guests?: number;
}

export interface Entity {
  kind: EntityKind;
  id: string;
  vertical: Vertical;
  /** Texts with their importance: a match in the name means more than in the description. */
  fields: [text: string, weight: number][];
  rating: number;
  price?: Money;
  offers?: Offer[];
  /** Longest delivery time. */
  minutes?: number;
  inStock: boolean;
  /** What makes two things alike: a cuisine, a category, a place. */
  tags: string[];
}

const NAME = 10;
const TYPE = 7;
const GROUP = 5;
const DETAILS = 2;

const nameOf = (list: { id: string; name: string }[], id: string) =>
  list.find((item) => item.id === id)?.name ?? "";

export function listEntities(catalog: Catalog): Entity[] {
  const venues = new Map(catalog.venues.map((venue) => [venue.id, venue]));

  return [
    ...catalog.venues.map(
      (venue): Entity => ({
        kind: "venue",
        id: venue.id,
        vertical: "food",
        fields: [
          [venue.name, NAME],
          [nameOf(catalog.cuisines, venue.cuisineId), TYPE],
          [venue.about, DETAILS],
        ],
        rating: venue.rating,
        minutes: venue.minutes[1],
        inStock: true,
        tags: [venue.cuisineId],
      }),
    ),
    ...catalog.dishes.map(({ id, venueId, venueName, dish }): Entity => {
      const venue = venues.get(venueId);
      return {
        kind: "dish",
        id,
        vertical: "food",
        fields: [
          [dish.name, NAME],
          [dish.section, TYPE],
          [nameOf(catalog.cuisines, venue?.cuisineId ?? ""), DETAILS],
          [dish.description, DETAILS],
          [venueName, 1],
        ],
        rating: venue?.rating ?? 0,
        price: dish.price,
        minutes: venue?.minutes[1],
        inStock: true,
        tags: [dish.section],
      };
    }),
    ...catalog.products.map((product): Entity => {
      const category = catalog.categories.find((item) => item.id === product.categoryId);
      return {
        kind: "product",
        id: product.id,
        vertical: "shop",
        fields: [
          [product.name, NAME],
          [nameOf(category?.subcategories ?? [], product.subcategoryId), TYPE],
          [category?.name ?? "", GROUP],
          [product.description, DETAILS],
          [nameOf(catalog.stores, product.storeId), 1],
        ],
        rating: product.rating,
        price: product.price,
        inStock: product.inStock,
        tags: [product.categoryId],
      };
    }),
    ...catalog.stores.map(
      (store): Entity => ({
        kind: "store",
        id: store.id,
        vertical: "shop",
        fields: [
          [store.name, NAME],
          [store.description, DETAILS],
        ],
        rating: store.rating,
        inStock: true,
        tags: [],
      }),
    ),
    ...catalog.providers.map(
      (provider): Entity => ({
        kind: "provider",
        id: provider.id,
        vertical: "services",
        fields: [
          [provider.name, NAME],
          [provider.profession, NAME],
          ...provider.services.map((item): [string, number] => [item.name, TYPE]),
          [nameOf(catalog.serviceCategories, provider.categoryId), GROUP],
          ...provider.features.map((text): [string, number] => [text, DETAILS]),
          [provider.about, DETAILS],
        ],
        rating: provider.rating,
        offers: provider.services.map(({ id, name, price }) => ({ id, name, price })),
        inStock: true,
        tags: [provider.categoryId],
      }),
    ),
    ...catalog.stays.map(
      (stay): Entity => ({
        kind: "stay",
        id: stay.id,
        vertical: "stays",
        fields: [
          [stay.name, NAME],
          // The only thing a place is chosen by, so it is as important as the name.
          [nameOf(catalog.places, stay.placeId), NAME],
          [stay.location, GROUP],
          ...stay.amenities.map((id): [string, number] => [amenities[id]?.name ?? "", GROUP]),
          ...stay.rooms.map((room): [string, number] => [room.name, DETAILS]),
          [stay.about, DETAILS],
        ],
        rating: stay.rating,
        offers: stay.rooms.map(({ id, name, price, guests }) => ({ id, name, price, guests })),
        inStock: true,
        tags: [stay.placeId],
      }),
    ),
    ...catalog.addresses.map(
      (address): Entity => ({
        kind: "address",
        id: address.id,
        vertical: "taxi",
        fields: [
          [address.label, NAME],
          [address.line, GROUP],
        ],
        rating: 0,
        inStock: true,
        tags: [],
      }),
    ),
  ];
}
