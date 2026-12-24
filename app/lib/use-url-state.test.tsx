import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";

import { LocalUrlState, useUrlState } from "~/lib/use-url-state";

function Filter({ name }: { name: string }) {
  const { params, set } = useUrlState();
  return (
    <button type="button" onClick={() => set({ sort: "cheap" })}>
      {name}: {params.get("sort") ?? "нет"}
    </button>
  );
}

function Local({ name }: { name: string }) {
  const [value, setValue] = useState("");
  return (
    <LocalUrlState value={value} onChange={setValue}>
      <Filter name={name} />
    </LocalUrlState>
  );
}

test("two lists on one screen keep their filters apart, an ordinary one uses the URL", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/?sort=rating"]}>
      <Local name="Первый" />
      <Local name="Второй" />
      <Filter name="Обычный" />
    </MemoryRouter>,
  );

  await user.click(screen.getByRole("button", { name: /Первый/ }));
  expect(screen.getByRole("button", { name: "Первый: cheap" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Второй: нет" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Обычный: rating" })).toBeInTheDocument();
});
