import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, Outlet } from "react-router";
import { expect, test } from "vitest";

import { Providers } from "~/providers";
import Cart from "~/routes/cart";
import Checkout from "~/routes/checkout";
import OrderPage from "~/routes/order";
import Orders from "~/routes/orders";
import ProductPage from "~/routes/product";

function TestRoot() {
  return (
    <Providers>
      <Outlet />
    </Providers>
  );
}

test("a product goes through the cart and checkout into active orders", async () => {
  const user = userEvent.setup();
  const Stub = createRoutesStub([
    {
      Component: TestRoot,
      children: [
        { path: "/shop/product/:productId", Component: ProductPage },
        { path: "/cart", Component: Cart },
        { path: "/checkout", Component: Checkout },
        { path: "/orders", Component: Orders },
        { path: "/orders/:orderId", Component: OrderPage },
      ],
    },
  ]);
  const { unmount } = render(<Stub initialEntries={["/shop/product/p10"]} />);

  const [addButton] = await screen.findAllByRole("button", { name: "В корзину" });
  await user.click(addButton as HTMLElement);
  await user.click(screen.getByRole("link", { name: "Корзина, товаров: 1" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Корзина" })).toBeInTheDocument();
  expect(screen.getByText("Набор керамических кружек")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Оформить" }));

  const [orderButton] = await screen.findAllByRole("button", { name: /^Заказать/ });
  // Address and payment are still loading.
  await waitFor(() => expect(orderButton).toBeEnabled());
  await user.dblClick(orderButton as HTMLElement);

  expect(await screen.findByRole("heading", { level: 1, name: /^Заказ №/ })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Корзина" })).toBeInTheDocument();

  unmount();

  render(<Stub initialEntries={["/orders"]} />);
  expect(await screen.findByRole("tab", { name: "Активные", selected: true })).toBeInTheDocument();
  // Exactly one: a double click must not create two orders.
  expect(await screen.findAllByText("Домашняя полка")).toHaveLength(1);
});
