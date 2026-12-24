import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";

import { BlockRenderer } from "~/blocks/block-renderer";
import type { ScreenLayout } from "~/blocks/types";

function promo(id: string) {
  return {
    id,
    type: "promo-carousel",
    variant: "default",
    props: { title: `Блок ${id}`, items: [] },
  };
}

/** Layouts will arrive as JSON from outside, so tests feed them the same way. */
function renderLayout(blocks: object[]) {
  const layout: ScreenLayout = JSON.parse(JSON.stringify({ screen: "home", blocks }));
  return render(<BlockRenderer layout={layout} />, { wrapper: MemoryRouter });
}

function headings() {
  return screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
}

beforeEach(() => {
  // React reports errors caught by a boundary; here they are expected.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

test("the layout alone decides which blocks are shown and in what order", () => {
  const { unmount } = renderLayout([promo("A"), promo("B")]);
  expect(headings()).toEqual(["Блок A", "Блок B"]);
  unmount();

  renderLayout([promo("B"), promo("C"), promo("A")]);
  expect(headings()).toEqual(["Блок B", "Блок C", "Блок A"]);
});

test("an unknown block type is skipped with a notice in development", () => {
  renderLayout([promo("A"), { id: "x", type: "toString", variant: "default", props: {} }]);

  expect(headings()).toEqual(["Блок A"]);
  expect(screen.getByText(/Неизвестный тип блока/)).toBeInTheDocument();
});

test("a broken block does not take down its neighbours", () => {
  renderLayout([promo("A"), { ...promo("broken"), props: {} }, promo("B")]);

  expect(headings()).toEqual(["Блок A", "Блок B"]);
  expect(screen.getByText(/«broken» не удалось показать/)).toBeInTheDocument();
});
