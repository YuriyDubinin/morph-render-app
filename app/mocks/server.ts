import type {
  Address,
  Category,
  Conversation,
  Dish,
  Message,
  NewOrder,
  Option,
  Order,
  Product,
  Review,
  RideOption,
  ScheduleDay,
  ServiceProvider,
  Store,
  Venue,
} from "~/data/types";
import * as account from "~/mocks/account";
import * as food from "~/mocks/food";
import * as services from "~/mocks/services";
import * as shop from "~/mocks/shop";

/*
 * Fake backend. It is loaded as a separate chunk and used only by app/data/queries.ts,
 * so replacing it with real requests does not touch any screen.
 */

const LATENCY_MS = 200;

let orders: Order[] = account.buildOrders();
let conversations: Conversation[] = account.buildConversations();
let nextOrderNumber = 1007;

async function respond<T>(data: T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
  return data;
}

export const getAddresses = (): Promise<Address[]> => respond(account.addresses);
export const getPaymentMethods = (): Promise<Option[]> => respond(account.paymentMethods);
export const getReviews = (): Promise<Review[]> => respond(account.reviews);

export const getCuisines = (): Promise<Option[]> => respond(food.cuisines);
export const getVenues = (): Promise<Venue[]> => respond(food.venues);
export const getCategories = (): Promise<Category[]> => respond(shop.categories);
export const getProducts = (): Promise<Product[]> => respond(shop.products);
export const getStores = (): Promise<Store[]> => respond(shop.stores);
export const getServiceCategories = (): Promise<Option[]> => respond(services.serviceCategories);
export const getProviders = (): Promise<ServiceProvider[]> => respond(services.providers);
export const getRideOptions = (): Promise<RideOption[]> => respond(services.rideOptions);
export const getSchedule = (): Promise<ScheduleDay[]> =>
  respond(services.buildSchedule(new Date()));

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
