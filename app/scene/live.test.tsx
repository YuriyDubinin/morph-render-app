import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { SHORTCUT_IDS } from "~/blocks/types";
import { Providers } from "~/providers";
import Home from "~/routes/home";
import Live from "~/routes/live";
import Shell from "~/routes/shell";
import { restoreScenes, useScenes } from "~/scene/store";
import { LONG_PAUSE } from "~/scene/timing";
import { useCart } from "~/stores/cart";

const initial = useScenes.getState();

function TestRoot() {
  return (
    <Providers>
      <Shell />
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

const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Что нужно?" });
const floatingOrb = () => screen.queryByRole("button", { name: "Открыть чат с Юкой" });

/** Types without sending anything: there is nothing to press. */
async function say(user: ReturnType<typeof userEvent.setup>, text: string) {
  const orb = floatingOrb();
  if (orb) {
    await user.click(orb);
  }
  await user.type(await screen.findByRole("textbox", { name: "Что нужно?" }), text);
}

const status = () => within(screen.getByRole("complementary", { name: "Юка" })).getByRole("status");
/** The first scene also loads the whole catalog, so a busy computer needs more than a second. */
const title = (name: string) => screen.findByRole("heading", { level: 1, name }, { timeout: 4000 });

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

test("the screen follows the text", async () => {
  const user = userEvent.setup();
  renderApp("/");
  await say(user, "Хочу пиццу до 700 ₽");
  const input = field();
  expect(await title("Пицца")).toBeInTheDocument();
  expect(await screen.findByText("Самое подходящее")).toBeInTheDocument();
  const [scene] = useScenes.getState().scenes;

  // The page has changed under the field, and the user goes on in the middle of the phrase.
  expect(field()).toBe(input);
  expect(input).toHaveFocus();
  await user.type(input, " подешевле");
  expect(await screen.findByRole("button", { name: /Сначала дешевле/ })).toBeInTheDocument();
  expect(input).toHaveValue("Хочу пиццу до 700 ₽ подешевле");
  await waitFor(() => expect(status()).toHaveTextContent("Экран собран"));
  expect(useScenes.getState().scenes.map(({ id }) => id)).toEqual([scene?.id]);

  // The condition leaves the text, and the screen follows.
  await user.click(screen.getByRole("button", { name: /Убрать условие:\s*до 700/ }));
  await waitFor(() => expect(input).toHaveValue("Хочу пиццу подешевле"));
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: /Убрать условие:\s*до 700/ })).toBeNull(),
  );
  expect(screen.getByRole("button", { name: /Сначала дешевле/ })).toBeInTheDocument();
});

test("nothing is shown while the meaning is not clear", async () => {
  const user = userEvent.setup();
  renderApp("/");
  await say(user, "хочу");
  await new Promise((resolve) => setTimeout(resolve, LONG_PAUSE + 100));
  expect(useScenes.getState().scenes).toEqual([]);

  await user.type(field(), " пиццу до 7");
  expect(await title("Пицца")).toBeInTheDocument();
  // Seven rubles are a remark only for those who have really stopped there.
  expect(screen.queryByText(/ничего не нашлось/)).toBeNull();
  await user.type(field(), "00 ");
  expect(await screen.findByRole("button", { name: /Убрать условие:\s*до 700/ })).toBeVisible();

  // The last good screen stays when the rest is nonsense.
  await user.type(field(), "{Enter}");
  await user.clear(field());
  await user.type(field(), "абырвалг{Enter}");
  await waitFor(() => expect(status()).toHaveTextContent("Ничего не нашлось"));
  expect(await title("Пицца")).toBeInTheDocument();
});

test("an erased phrase brings the ordinary screen back", async () => {
  const user = userEvent.setup();
  renderApp("/");
  await say(user, "маникюр завтра");
  const input = field();
  expect(await title("Маникюр")).toBeInTheDocument();
  await waitFor(() => expect(status()).toHaveTextContent("Экран собран"));

  await user.clear(input);
  expect(await screen.findByRole("heading", { name: "Акции" })).toBeInTheDocument();
  expect(field()).toBe(input);
  expect(input).toHaveFocus();
  expect(screen.getByRole("list", { name: "Недавние запросы" })).toHaveTextContent(
    "маникюр завтра",
  );
  expect(screen.queryByRole("button", { name: "Вернуться к сборке" })).toBeNull();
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
  renderApp("/");
  await say(user, "маникюр завтра{Enter}");
  expect(await title("Маникюр")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Обычный вид" }));
  expect(await screen.findByRole("heading", { name: "Акции" })).toBeInTheDocument();
  expect(field()).toHaveValue("");

  await user.click(await screen.findByRole("button", { name: "Вернуться к сборке" }));
  expect(await title("Маникюр")).toBeInTheDocument();
  expect(field()).toHaveValue("маникюр завтра");
});

test("the chat of an ordinary page: the same field over a changing screen", async () => {
  const user = userEvent.setup();
  const { container } = renderApp();
  await say(user, "маникюр завтра");
  const input = field();
  expect(await title("Маникюр")).toBeInTheDocument();
  expect(field()).toBe(input);
  expect(input).toHaveFocus();
  expect(container.querySelectorAll("[data-orb]")).toHaveLength(1);
  expect(useScenes.getState().origin?.href).toBe("/shop?sort=cheap");

  // Without the chat the same text is in the line.
  await user.keyboard("{Escape}");
  await waitFor(() => expect(field()).toHaveAttribute("id", "yuka-input"));
  expect(field()).toHaveValue("маникюр завтра");
  await waitFor(() => expect(field()).toHaveFocus());

  // The shop has no line, so the field moves back to the chat.
  await user.clear(field());
  expect(await title("Обычный магазин")).toBeInTheDocument();
  await waitFor(() => expect(field()).toHaveAttribute("id", "yuka-chat-input"));
  expect(field()).toHaveFocus();
});

test("the screen survives a reload, broken data does not", async () => {
  const user = userEvent.setup();
  const { unmount } = renderApp();
  await say(user, "отель у моря на двоих{Enter}");
  expect(await title("Отель у моря")).toBeInTheDocument();
  const id = useScenes.getState().scenes[0]?.id;
  unmount();

  useScenes.setState(initial, true);
  act(restoreScenes);
  renderApp(`/live/${id}`);
  expect(await title("Отель у моря")).toBeInTheDocument();
  expect(field()).toHaveValue("отель у моря на двоих");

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
  expect(field()).toHaveValue("Маникюр завтра");
});

test("Escape closes the chat and returns the focus to the orb", async () => {
  const user = userEvent.setup();
  renderApp();
  await user.click(screen.getByRole("button", { name: "Открыть чат с Юкой" }));
  await screen.findByRole("textbox", { name: "Что нужно?" });
  await user.keyboard("{Escape}");
  await waitFor(() => expect(floatingOrb()).toHaveFocus());
});

test("the panel under the line: examples, then recent phrases", async () => {
  const user = userEvent.setup();
  const { container } = renderApp("/");
  expect(await screen.findByRole("textbox", { name: "Что нужно?" })).not.toHaveFocus();
  expect(container.querySelector('a[href^="/search"]')).toBeNull();
  expect(container.querySelectorAll("[data-orb]")).toHaveLength(1);
  // Nothing is asked from the model until the user comes to the line.
  expect(fetch).not.toHaveBeenCalled();

  await user.click(field());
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
  await user.click(screen.getByRole("button", { name: "Обычный вид" }));
  await screen.findByRole("heading", { name: "Акции" });

  await user.click(field());
  expect(screen.getByRole("list", { name: "Недавние запросы" })).toHaveTextContent(
    "Маникюр завтра",
  );
  await user.click(screen.getByRole("button", { name: "Очистить" }));
  expect(await screen.findByRole("list", { name: "Например" })).toBeInTheDocument();
  // Leaving the line with the keyboard closes the panel.
  await user.tab({ shift: true });
  expect(screen.queryByRole("list", { name: "Например" })).toBeNull();
});

test("the model is asked once, after a long pause, about the last text only", async () => {
  const user = userEvent.setup();
  renderApp("/");
  await say(user, "ломит");
  await user.type(field(), " поясницу");
  await waitFor(() => expect(status()).toHaveTextContent("Ничего не нашлось"), {
    timeout: 3000,
  });
  const phrases = vi
    .mocked(fetch)
    .mock.calls.map(([, request]) => JSON.parse(String(request?.body)).messages[1].content)
    .filter((content) => content !== "«привет»");
  expect(phrases).toEqual(["«ломит поясницу»"]);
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
