import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "~/routes/home";

test("shows the product name as the only top-level heading", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("MorphRender");
});
