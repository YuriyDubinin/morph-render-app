import {
  type QueryClient,
  queryOptions,
  type UseQueryOptions,
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  MenuItem,
  NewOrder,
  Order,
  Product,
  ServiceProvider,
  Stay,
  Venue,
} from "~/data/types";
import { localize, toSource, useI18n } from "~/i18n/translate";
import type { Catalog } from "~/lib/search/catalog";

/*
 * The only module that knows where data comes from. To connect a real backend,
 * replace `server()` calls with `api()` from app/lib/api.ts.
 */
const server = () => import("~/mocks/server");

const addresses = queryOptions({
  queryKey: ["addresses"],
  queryFn: async () => (await server()).getAddresses(),
});
const paymentMethods = queryOptions({
  queryKey: ["payment-methods"],
  queryFn: async () => (await server()).getPaymentMethods(),
});
const cuisines = queryOptions({
  queryKey: ["cuisines"],
  queryFn: async () => (await server()).getCuisines(),
});
const venues = queryOptions({
  queryKey: ["venues"],
  queryFn: async () => (await server()).getVenues(),
});
const categories = queryOptions({
  queryKey: ["categories"],
  queryFn: async () => (await server()).getCategories(),
});
const products = queryOptions({
  queryKey: ["products"],
  queryFn: async () => (await server()).getProducts(),
});
const stores = queryOptions({
  queryKey: ["stores"],
  queryFn: async () => (await server()).getStores(),
});
const serviceCategories = queryOptions({
  queryKey: ["service-categories"],
  queryFn: async () => (await server()).getServiceCategories(),
});
const providers = queryOptions({
  queryKey: ["providers"],
  queryFn: async () => (await server()).getProviders(),
});
const dishes = queryOptions({
  queryKey: ["dishes"],
  queryFn: async () => (await server()).getDishes(),
});
const places = queryOptions({
  queryKey: ["places"],
  queryFn: async () => (await server()).getPlaces(),
});
const stays = queryOptions({
  queryKey: ["stays"],
  queryFn: async () => (await server()).getStays(),
});
const rideOptions = queryOptions({
  queryKey: ["ride-options"],
  queryFn: async () => (await server()).getRideOptions(),
});
const orders = queryOptions({
  queryKey: ["orders"],
  queryFn: async () => (await server()).getOrders(),
});
const conversations = queryOptions({
  queryKey: ["conversations"],
  queryFn: async () => (await server()).getConversations(),
});

/** Source texts of everything that can be searched, from the cache where possible. */
export async function loadCatalog(client: QueryClient): Promise<Catalog> {
  const [
    venueList,
    cuisineList,
    dishList,
    productList,
    categoryList,
    storeList,
    providerList,
    serviceCategoryList,
    stayList,
    placeList,
    addressList,
  ] = await Promise.all([
    client.ensureQueryData(venues),
    client.ensureQueryData(cuisines),
    client.ensureQueryData(dishes),
    client.ensureQueryData(products),
    client.ensureQueryData(categories),
    client.ensureQueryData(stores),
    client.ensureQueryData(providers),
    client.ensureQueryData(serviceCategories),
    client.ensureQueryData(stays),
    client.ensureQueryData(places),
    client.ensureQueryData(addresses),
  ]);

  return {
    venues: venueList,
    cuisines: cuisineList,
    dishes: dishList,
    products: productList,
    categories: categoryList,
    stores: storeList,
    providers: providerList,
    serviceCategories: serviceCategoryList,
    stays: stayList,
    places: placeList,
    addresses: addressList,
  };
}

type TextQuery<T> = UseQueryOptions<T, Error, T, string[]>;

/** The cache keeps the source text; every screen gets it in the current language and currency. */
function useText<T>(query: TextQuery<T>): UseQueryResult<T>;
function useText<T, R>(query: TextQuery<T>, select?: (data: T) => R): UseQueryResult<R>;
function useText<T, R>(query: TextQuery<T>, select?: (data: T) => R) {
  useI18n();
  return useQuery({
    ...query,
    select: (data: T) => (select ? select(localize(data)) : localize(data)),
  });
}

export const useAddresses = () => useText(addresses);
export const usePaymentMethods = () => useText(paymentMethods);
export const useCuisines = () => useText(cuisines);
export const useVenues = (select?: (list: Venue[]) => Venue[]) => useText(venues, select);
export const useCategories = () => useText(categories);
/** `select` narrows the cached list, for example to deals only. */
export const useProducts = (select?: (list: Product[]) => Product[]) => useText(products, select);
export const useDishes = (select?: (list: MenuItem[]) => MenuItem[]) => useText(dishes, select);
export const usePlaces = () => useText(places);
export const useStays = (select?: (list: Stay[]) => Stay[]) => useText(stays, select);
export const useStores = () => useText(stores);
export const useServiceCategories = () => useText(serviceCategories);
export const useProviders = (select?: (list: ServiceProvider[]) => ServiceProvider[]) =>
  useText(providers, select);
export const useRideOptions = () => useText(rideOptions);
export const useOrders = () => useText(orders);
export const useConversations = () => useText(conversations);

/** `topic` is "food", "product" and so on; `subject` is a cuisine, a category or a place. */
export const useReviews = (topic: string, subject: string, id: string) =>
  useText({
    queryKey: ["reviews", topic, subject, id],
    queryFn: async () => (await server()).getReviews(topic, subject, id),
  });

export const usePhotoCredits = () =>
  useQuery({
    queryKey: ["photo-credits"],
    queryFn: async () => (await server()).getPhotoCredits(),
  });

export const useMenu = (venueId: string) =>
  useText({
    queryKey: ["menu", venueId],
    queryFn: async () => (await server()).getMenu(venueId),
  });

export const useSchedule = (providerId: string) =>
  useQuery({
    queryKey: ["schedule", providerId],
    queryFn: async () => (await server()).getSchedule(providerId),
  });

/** Null means "not found", as opposed to "still loading". */
const byId =
  (id: string) =>
  <T extends { id: string }>(list: T[]): T | null =>
    list.find((item) => item.id === id) ?? null;

// Single items come from the cached lists, so a page opened from a card has its data at once.
export const useAddress = (id: string) => useText(addresses, byId(id));
export const useVenue = (id: string) => useText(venues, byId(id));
export const useProduct = (id: string) => useText(products, byId(id));
export const useStore = (id: string) => useText(stores, byId(id));
export const useCategory = (id: string) => useText(categories, byId(id));
export const useProvider = (id: string) => useText(providers, byId(id));
export const useStay = (id: string) => useText(stays, byId(id));
export const useOrder = (id: string) => useText(orders, byId(id));
export const useConversation = (id: string) => useText(conversations, byId(id));

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (order: NewOrder): Promise<Order> =>
      (await server()).createOrder(toSource(order)),
    // Put the order into the cached list right away: the next screen is its own page.
    onSuccess: (order) =>
      queryClient.setQueryData(orders.queryKey, (list) => list && [order, ...list]),
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => (await server()).cancelOrder(id),
    onSuccess: (list) => queryClient.setQueryData(orders.queryKey, list),
  });
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (text: string) => (await server()).sendMessage(conversationId, text),
    onSuccess: (list) => queryClient.setQueryData(conversations.queryKey, list),
  });
}

export function useMarkConversationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (conversationId: string) =>
      (await server()).markConversationRead(conversationId),
    onSuccess: (list) => queryClient.setQueryData(conversations.queryKey, list),
  });
}
