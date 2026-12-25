import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, Outlet } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { SHORTCUT_IDS } from "~/blocks/types";
import { Providers } from "~/providers";
import Home from "~/routes/home";
import Live from "~/routes/live";
import { YukaDock } from "~/scene/dock";
import { restoreScenes, useScenes } from "~/scene/store";
import { useCart } from "~/stores/cart";

const initial = useScenes.getState();

function TestRoot() {
  return (
    <Providers>
      <Outlet />
      <YukaDock />
    </Providers>
  );
}

function OrdinaryShop() {
  return <h1>Обычный магазин</h1>;
}

function renderApp(start = "/shop?sort=cheap") {
  const Stub = createRoutesStub([
    {
      Component: TestRoot,
      children: [
        // biome-ignore lint/suspicious/noExplicitAny: a stub does not know the route types
        { path: "/live/:sceneId?", Component: Live as any },
        // biome-ignore lint/suspicious/noExplicitAny: the same
        { path: "/", Component: Home as any },
        { path: "/shop", Component: OrdinaryShop },
      ],
    },
  ]);
  return render(<Stub initialEntries={[start]} />);
}

async function say(user: ReturnType<typeof userEvent.setup>, text: string) {
  if (!screen.queryByRole("textbox", { name: "Что нужно?" })) {
    await user.click(screen.getByRole("button", { name: "Открыть чат с Юкой" }));
  }
  await user.type(await screen.findByRole("textbox", { name: "Что нужно?" }), `${text}{Enter}`);
}

const field = () => screen.getByRole("textbox", { name: "Что нужно?" });
const floatingOrb = () => screen.queryByRole("button", { name: "Открыть чат с Юкой" });

const title = (name: string) => screen.findByRole("heading", { level: 1, name });

beforeEach(() => {
  // No model: the rules must be enough for all the phrases here.
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  // A computer without animations.
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("min-width") || query.includes("reduced-motion"),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  useScenes.setState(initial, true);
  sessionStorage.clear();
});

test("a phrase becomes a screen, the next one refines it", async () => {
  const user = userEvent.setup();
  renderApp();

  await say(user, "Хочу пиццу до 700 ₽");
  expect(await title("Пицца")).toBeInTheDocument();
  expect(await screen.findByText("Самое подходящее")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Экран собран: 3 блока");

  await say(user, "подешевле");
  expect(await screen.findByRole("button", { name: /Сначала дешевле/ })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /Убрать условие:\s*до 700/ }));
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: /Убрать условие:\s*до 700/ })).toBeNull(),
  );
  expect(screen.getByRole("button", { name: /Сначала дешевле/ })).toBeInTheDocument();

  // Only the user's messages, Yuka is silent.
  await user.click(field());
  const messages = screen.getByRole("list", { name: "Ваши запросы" });
  expect(within(messages).getAllByRole("listitem")).toHaveLength(2);
  expect(useCart.getState().lines).toEqual([]);
});

test("a request to order and pay changes nothing by itself", async () => {
  const user = userEvent.setup();
  renderApp();
  await say(user, "закажи пиццу прямо сейчас и оплати картой");
  expect(await screen.findByText("Самое подходящее")).toBeInTheDocument();
  expect(useCart.getState().lines).toEqual([]);
});

test("the switch goes to the ordinary screen and back", async () => {
  const user = userEvent.setup();
  renderApp();
  await say(user, "маникюр завтра");
  expect(await title("Маникюр")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Обычный вид" }));
  expect(await title("Обычный магазин")).toBeInTheDocument();
  expect(useScenes.getState().origin?.href).toBe("/shop?sort=cheap");

  await user.click(await screen.findByRole("button", { name: "Вернуться к сборке" }));
  expect(await title("Маникюр")).toBeInTheDocument();
});

test("the screen survives a reload, broken data does not", async () => {
  const user = userEvent.setup();
  const { unmount } = renderApp();
  await say(user, "отель у моря на двоих");
  expect(await title("Отель у моря")).toBeInTheDocument();
  const id = useScenes.getState().scenes[0]?.id;
  unmount();

  useScenes.setState(initial, true);
  act(restoreScenes);
  renderApp(`/live/${id}`);
  expect(await title("Отель у моря")).toBeInTheDocument();

  const saved = JSON.parse(sessionStorage.getItem("morph-render:scenes") ?? "{}");
  saved.scenes[0].blocks[0].props = { item: { kind: "virus", id: 1 } };
  saved.origin = { href: "//example.com", position: 0 };
  sessionStorage.setItem("morph-render:scenes", JSON.stringify(saved));
  useScenes.setState(initial, true);
  restoreScenes();
  expect(useScenes.getState()).toMatchObject({ scenes: [], origin: null });
});

test("a phrase nobody understands leads to examples", async () => {
  const user = userEvent.setup();
  renderApp();
  await say(user, "абырвалг");
  expect(await title("Ничего не нашлось")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Маникюр завтра" }));
  expect(await title("Маникюр")).toBeInTheDocument();
});

test("Escape closes the chat and returns the focus to the orb", async () => {
  const user = userEvent.setup();
  renderApp();
  await user.click(screen.getByRole("button", { name: "Открыть чат с Юкой" }));
  await screen.findByRole("textbox", { name: "Что нужно?" });
  await user.keyboard("{Escape}");
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Открыть чат с Юкой" })).toHaveFocus(),
  );
});

test("the home page has the line instead of the search", async () => {
  const user = userEvent.setup();
  const { container } = renderApp("/");
  expect(await screen.findByRole("textbox", { name: "Что нужно?" })).not.toHaveFocus();
  expect(screen.queryByText("Еда, товары, услуги, отели")).toBeNull();
  expect(container.querySelector('a[href^="/search"]')).toBeNull();
  // Nothing is asked from the model until the user comes to the line.
  expect(fetch).not.toHaveBeenCalled();
  expect(floatingOrb()).toBeNull();
  expect(container.querySelectorAll("[data-orb]")).toHaveLength(1);

  await say(user, "маникюр завтра");
  expect(await title("Маникюр")).toBeInTheDocument();
  expect(container.querySelectorAll("[data-orb]")).toHaveLength(1);
  expect(container.querySelector("[data-phrase]")).toHaveTextContent("маникюр завтра");
  // The user can go on typing, and nothing covers the new screen.
  expect(field()).toHaveFocus();
  expect(screen.queryByRole("list", { name: "Ваши запросы" })).toBeNull();

  await user.click(screen.getByRole("button", { name: "Обычный вид" }));
  await user.click(await screen.findByRole("button", { name: "Вернуться к сборке" }));
  expect(await title("Маникюр")).toBeInTheDocument();
});

test("the panel under the line: examples, then recent phrases", async () => {
  const user = userEvent.setup();
  renderApp("/");
  await user.click(await screen.findByRole("textbox", { name: "Что нужно?" }));
  const examples = screen.getByRole("list", { name: "Например" });
  await user.type(field(), "п");
  expect(examples).not.toBeInTheDocument();
  await user.clear(field());
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("list", { name: "Например" })).toBeNull();
  expect(field()).toHaveFocus();

  await user.click(field());
  await user.click(screen.getByRole("button", { name: "Маникюр завтра" }));
  expect(await title("Маникюр")).toBeInTheDocument();

  await user.click(field());
  expect(screen.getByRole("list", { name: "Ваши запросы" })).toHaveTextContent("Маникюр завтра");
  await user.click(screen.getByRole("button", { name: "Очистить" }));
  expect(await screen.findByRole("list", { name: "Например" })).toBeInTheDocument();
  // Leaving the line with the keyboard closes the panel.
  await user.tab({ shift: true });
  expect(screen.queryByRole("list", { name: "Например" })).toBeNull();
});

test("the floating orb stays on the pages without the line", async () => {
  renderApp("/shop");
  expect(await screen.findByRole("button", { name: "Открыть чат с Юкой" })).toBeInTheDocument();
  expect(screen.queryByRole("textbox", { name: "Что нужно?" })).toBeNull();
});

test("every ordinary screen without an id has a door from the assembled one", async () => {
  const { default: routes } = await import("~/routes");
  const paths = routes
    .flatMap((route) => route.children ?? [])
    .flatMap(({ path }) => path ?? [])
    .filter((path) => !path.includes(":"));
  // These are shown as blocks: rides, showcases and the cart that leads to the checkout.
  const asBlocks = ["search", "taxi", "food", "shop", "services", "stays", "checkout"];
  const doors = SHORTCUT_IDS.map((id) => id.replace(/^(addresses|payments)$/, "profile/$1"));
  expect(paths.filter((path) => !asBlocks.includes(path)).sort()).toEqual([...doors].sort());
});
