import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { NewOrder, Order, Product } from "~/data/types";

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
const reviews = queryOptions({
  queryKey: ["reviews"],
  queryFn: async () => (await server()).getReviews(),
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

export const useAddresses = () => useQuery(addresses);
export const usePaymentMethods = () => useQuery(paymentMethods);
export const useReviews = () => useQuery(reviews);
export const useCuisines = () => useQuery(cuisines);
export const useVenues = () => useQuery(venues);
export const useCategories = () => useQuery(categories);
/** `select` narrows the cached list, for example to deals only. */
export const useProducts = (select?: (list: Product[]) => Product[]) =>
  useQuery({ ...products, select });
export const useStores = () => useQuery(stores);
export const useServiceCategories = () => useQuery(serviceCategories);
export const useProviders = () => useQuery(providers);
export const useRideOptions = () => useQuery(rideOptions);
export const useOrders = () => useQuery(orders);
export const useConversations = () => useQuery(conversations);

export const useMenu = (venueId: string) =>
  useQuery({
    queryKey: ["menu", venueId],
    queryFn: async () => (await server()).getMenu(venueId),
  });

export const useSchedule = (providerId: string) =>
  useQuery({
    queryKey: ["schedule", providerId],
    queryFn: async () => (await server()).getSchedule(),
  });

/** Null means "not found", as opposed to "still loading". */
const byId =
  (id: string) =>
  <T extends { id: string }>(list: T[]): T | null =>
    list.find((item) => item.id === id) ?? null;

// Single items come from the cached lists, so a page opened from a card has its data at once.
export const useAddress = (id: string) => useQuery({ ...addresses, select: byId(id) });
export const useVenue = (id: string) => useQuery({ ...venues, select: byId(id) });
export const useProduct = (id: string) => useQuery({ ...products, select: byId(id) });
export const useStore = (id: string) => useQuery({ ...stores, select: byId(id) });
export const useCategory = (id: string) => useQuery({ ...categories, select: byId(id) });
export const useProvider = (id: string) => useQuery({ ...providers, select: byId(id) });
export const useOrder = (id: string) => useQuery({ ...orders, select: byId(id) });
export const useConversation = (id: string) => useQuery({ ...conversations, select: byId(id) });

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (order: NewOrder): Promise<Order> => (await server()).createOrder(order),
    // Put the order into the cached list right away: the next screen is its own page.
    onSuccess: (order) =>
      queryClient.setQueryData(orders.queryKey, (list) => list && [order, ...list]),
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
