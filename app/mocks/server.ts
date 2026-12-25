import type {
  Address,
  Category,
  Conversation,
  Dish,
  MenuItem,
  Message,
  NewOrder,
  Option,
  Order,
  PhotoCredit,
  PhotoOption,
  Product,
  Review,
  RideOption,
  ScheduleDay,
  ServiceProvider,
  Stay,
  Store,
  Venue,
} from "~/data/types";
import * as account from "~/mocks/account";
import { buildConversations } from "~/mocks/conversations";
import * as food from "~/mocks/food";
import { buildOrders } from "~/mocks/orders";
import { reviewsOf } from "~/mocks/reviews";
import { rideOptions } from "~/mocks/rides";
import * as services from "~/mocks/services";
import * as shop from "~/mocks/shop";
import * as stays from "~/mocks/stays";

/*
 * Fake backend. It is loaded as a separate chunk and used only by app/data/queries.ts,
 * so replacing it with real requests does not touch any screen.
 */

const LATENCY_MS = 200;

let orders: Order[] = buildOrders();
let conversations: Conversation[] = buildConversations();
let nextOrderNumber = Math.max(...orders.map((order) => Number(order.id))) + 1;

async function respond<T>(data: T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
  return data;
}

export const getAddresses = (): Promise<Address[]> => respond(account.addresses);
export const getPaymentMethods = (): Promise<Option[]> => respond(account.paymentMethods);
export const getReviews = (...about: Parameters<typeof reviewsOf>): Promise<Review[]> =>
  respond(reviewsOf(...about));

export const getCuisines = (): Promise<PhotoOption[]> => respond(food.cuisines);
export const getVenues = (): Promise<Venue[]> => respond(food.venues);
export const getCategories = (): Promise<Category[]> => respond(shop.categories);
export const getProducts = (): Promise<Product[]> => respond(shop.products);
export const getStores = (): Promise<Store[]> => respond(shop.stores);
export const getServiceCategories = (): Promise<PhotoOption[]> =>
  respond(services.serviceCategories);
export const getProviders = (): Promise<ServiceProvider[]> => respond(services.providers);
export const getRideOptions = (): Promise<RideOption[]> => respond(rideOptions);
export const getPlaces = (): Promise<PhotoOption[]> => respond(stays.places);
export const getStays = (): Promise<Stay[]> => respond(stays.stays);
export const getDishes = (): Promise<MenuItem[]> => respond(food.allDishes());

export function getSchedule(providerId: string): Promise<ScheduleDay[]> {
  const provider = services.providers.find((item) => item.id === providerId);
  return respond(provider ? services.buildSchedule(new Date(), provider.hours) : []);
}

/** Separate chunk: only the credits page needs it. */
export async function getPhotoCredits(): Promise<PhotoCredit[]> {
  return (await import("~/mocks/image-credits.json")).default;
}

export function getMenu(venueId: string): Promise<Dish[]> {
  const venue = food.venues.find((item) => item.id === venueId);
  return respond(venue ? food.menuOf(venue) : []);
}

export const getOrders = (): Promise<Order[]> => respond(orders);

export function createOrder(order: NewOrder): Promise<Order> {
  const created: Order = {
    ...order,
    id: String(nextOrderNumber++),
    createdAt: new Date().toISOString(),
  };
  orders = [created, ...orders];
  return respond(created);
}

/** The stored order decides whether it can still be cancelled, not the screen. */
export function cancelOrder(id: string): Promise<Order[]> {
  const order = orders.find((item) => item.id === id);
  if (
    order?.state !== "active" ||
    !order.cancelUntil ||
    Date.parse(order.cancelUntil) < Date.now()
  ) {
    return Promise.reject(new Error("The order can no longer be cancelled"));
  }
  orders = orders.map((item) => (item.id === id ? { ...item, state: "cancelled" } : item));
  return respond(orders);
}

export const getConversations = (): Promise<Conversation[]> => respond(conversations);

function updateConversation(id: string, update: (item: Conversation) => Conversation) {
  conversations = conversations.map((item) => (item.id === id ? update(item) : item));
  return respond(conversations);
}

export function sendMessage(conversationId: string, text: string): Promise<Conversation[]> {
  return updateConversation(conversationId, (conversation) => {
    const message: Message = {
      id: `m${conversation.messages.length + 1}`,
      own: true,
      text,
      time: "Сейчас",
    };
    return { ...conversation, messages: [...conversation.messages, message] };
  });
}

export function markConversationRead(conversationId: string): Promise<Conversation[]> {
  return updateConversation(conversationId, (conversation) => ({ ...conversation, unread: 0 }));
}
