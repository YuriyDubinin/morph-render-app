import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { Button } from "~/components/button";

test("does not submit a surrounding form by default", async () => {
  const onSubmit = vi.fn();
  const onClick = vi.fn();
  render(
    <form onSubmit={onSubmit}>
      <Button onClick={onClick}>Открыть</Button>
    </form>,
  );

  await userEvent.click(screen.getByRole("button", { name: "Открыть" }));

  expect(onClick).toHaveBeenCalledOnce();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("ignores clicks when disabled", async () => {
  const onClick = vi.fn();
  render(
    <Button disabled onClick={onClick}>
      Открыть
    </Button>,
  );

  // The CSS that sets pointer-events is not loaded in jsdom, so the click is attempted.
  await userEvent.click(screen.getByRole("button", { name: "Открыть" }));

  expect(onClick).not.toHaveBeenCalled();
});

test("keeps link semantics with asChild", () => {
  render(
    <Button asChild>
      <a href="/about">О проекте</a>
    </Button>,
  );

  const link = screen.getByRole("link", { name: "О проекте" });
  expect(link).toHaveAttribute("href", "/about");
  expect(link).not.toHaveAttribute("type");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
