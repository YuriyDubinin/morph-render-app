import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";

import { ChipGroup } from "~/components/chip-group";
import { Price } from "~/components/price";
import { QuantityStepper } from "~/components/quantity-stepper";
import { Sheet } from "~/components/sheet";

test("QuantityStepper changes the value and stops at its limits", async () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <QuantityStepper label="Суп" value={1} max={2} onChange={onChange} />,
  );

  expect(screen.getByRole("button", { name: "Уменьшить" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Увеличить" }));
  expect(onChange).toHaveBeenCalledWith(2);

  rerender(<QuantityStepper label="Суп" value={2} max={2} onChange={onChange} />);
  expect(screen.getByRole("button", { name: "Увеличить" })).toBeDisabled();
});

const chips = [
  { value: "a", label: "Первый" },
  { value: "b", label: "Второй" },
];

test("ChipGroup keeps one value in single mode and lets it be cleared", async () => {
  const onChange = vi.fn();
  render(<ChipGroup label="Фильтр" options={chips} value={["a"]} onChange={onChange} />);

  await userEvent.click(screen.getByRole("button", { name: "Второй" }));
  expect(onChange).toHaveBeenLastCalledWith(["b"]);
  await userEvent.click(screen.getByRole("button", { name: "Первый", pressed: true }));
  expect(onChange).toHaveBeenLastCalledWith([]);
});

test("ChipGroup collects several values in multiple mode", async () => {
  const onChange = vi.fn();
  render(<ChipGroup label="Фильтр" options={chips} value={["a"]} onChange={onChange} multiple />);

  await userEvent.click(screen.getByRole("button", { name: "Второй" }));
  expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
});

test("Price shows the discount only when the old price is higher", () => {
  const { rerender } = render(<Price amount={75_00} oldAmount={100_00} />);
  expect(screen.getByText("−25%")).toBeInTheDocument();

  rerender(<Price amount={100_00} oldAmount={100_00} />);
  expect(screen.queryByText(/%/)).not.toBeInTheDocument();
});

function SheetExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Открыть
      </button>
      <Sheet open={open} onOpenChange={setOpen} title="Адрес">
        Содержимое
      </Sheet>
    </>
  );
}

test("Sheet closes on Escape and returns focus to the opener", async () => {
  render(<SheetExample />);
  const opener = screen.getByRole("button", { name: "Открыть" });

  await userEvent.click(opener);
  expect(screen.getByRole("dialog", { name: "Адрес" })).toHaveTextContent("Содержимое");

  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await waitFor(() => expect(opener).toHaveFocus());
});
