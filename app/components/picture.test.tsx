import { fireEvent, render, screen } from "@testing-library/react";
import { ShoppingBag } from "lucide-react";
import { expect, test } from "vitest";

import { Picture } from "~/components/picture";
import type { Photo } from "~/data/types";

const photo: Photo = {
  src: "/images/mug",
  width: 640,
  height: 480,
  widths: [320, 640],
  color: "#aabbcc",
};

function renderPicture(value: Photo | undefined) {
  return render(<Picture photo={value} icon={ShoppingBag} tone="shop" sizes="50vw" alt="Кружка" />);
}

test("offers every prepared size in both formats", () => {
  const { container } = renderPicture(photo);
  const image = screen.getByRole("img", { name: "Кружка" });

  expect(image).toHaveAttribute("srcset", "/images/mug-320.webp 320w, /images/mug-640.webp 640w");
  expect(container.querySelector("source")).toHaveAttribute(
    "srcset",
    "/images/mug-320.avif 320w, /images/mug-640.avif 640w",
  );
  // Known dimensions keep the layout still while the file is loading.
  expect(image).toHaveAttribute("width", "640");
  expect(image).toHaveAttribute("loading", "lazy");
});

test("falls back to the placeholder when the file fails, and recovers with another photo", () => {
  const { rerender } = renderPicture(photo);
  fireEvent.error(screen.getByRole("img"));
  expect(screen.queryByRole("img")).not.toBeInTheDocument();

  const other = { ...photo, src: "/images/plate" };
  rerender(<Picture photo={other} icon={ShoppingBag} tone="shop" sizes="50vw" alt="Тарелка" />);
  expect(screen.getByRole("img", { name: "Тарелка" })).toBeInTheDocument();
});

test("shows the placeholder when there is no photo", () => {
  renderPicture(undefined);
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});
