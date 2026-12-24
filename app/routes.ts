import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  layout("routes/shell.tsx", [
    index("routes/home.tsx"),
    route("catalog", "routes/catalog.tsx"),
    route("search", "routes/search.tsx"),
    route("live/:sceneId?", "routes/live.tsx"),

    route("taxi", "routes/taxi.tsx"),
    route("food", "routes/food.tsx"),
    route("food/:venueId", "routes/venue.tsx"),
    route("shop", "routes/shop.tsx"),
    route("shop/category/:categoryId", "routes/category.tsx"),
    route("shop/product/:productId", "routes/product.tsx"),
    route("shop/store/:storeId", "routes/store.tsx"),
    route("services", "routes/services.tsx"),
    route("services/:providerId", "routes/provider.tsx"),

    route("stays", "routes/stays.tsx"),
    route("stays/:stayId", "routes/stay.tsx"),

    route("cart", "routes/cart.tsx"),
    route("checkout", "routes/checkout.tsx"),
    route("orders", "routes/orders.tsx"),
    route("orders/:orderId", "routes/order.tsx"),
    route("messages", "routes/messages.tsx"),
    route("messages/:conversationId", "routes/conversation.tsx"),
    route("profile", "routes/profile.tsx"),
    route("profile/addresses", "routes/addresses.tsx"),
    route("profile/payments", "routes/payments.tsx"),
    route("favorites", "routes/favorites.tsx"),
    route("credits", "routes/credits.tsx"),
  ]),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
