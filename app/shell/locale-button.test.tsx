import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";

import { formatPrice } from "~/lib/format";
import { LocaleButton } from "~/shell/locale-button";
import { restoreLocale, useLocale } from "~/stores/locale";

const initial = useLocale.getState();

afterEach(() => {
  useLocale.setState(initial, true);
  localStorage.clear();
});

test("switches the language and the currency and remembers the choice", async () => {
  const user = userEvent.setup();
  render(<LocaleButton />);

  await user.click(screen.getByRole("button", { name: /Язык и валюта/ }));
  await user.click(await screen.findByRole("radio", { name: "English" }));
  expect(await screen.findByRole("dialog", { name: "Language and currency" })).toBeVisible();
  expect(document.documentElement.lang).toBe("en");

  await user.click(screen.getByRole("radio", { name: /Dollar/ }));
  expect(formatPrice(8233_16)).toBe("$100");

  useLocale.setState(initial, true);
  await restoreLocale();
  expect(useLocale.getState()).toMatchObject({ language: "en", currency: "USD" });
});
