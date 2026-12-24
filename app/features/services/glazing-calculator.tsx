import { useState } from "react";
import { Button } from "~/components/button";
import { Field } from "~/components/field";
import { OptionRow } from "~/components/option-row";
import { RadioChips } from "~/components/radio-chips";
import { Section } from "~/components/section";
import type { GlazingCatalog } from "~/data/types";
import {
  type BalconyShape,
  estimateGlazing,
  type GlazingKind,
  parseSize,
  SIZE_LIMITS,
  shapeOptions,
} from "~/features/services/glazing";
import { localize, priceToken, t, toSource, useI18n } from "~/i18n/translate";
import { formatNumber, formatPrice } from "~/lib/format";

const KIND_NAMES: Record<GlazingKind, string> = { cold: "Холодное", warm: "Тёплое" };
const KINDS: GlazingKind[] = ["cold", "warm"];

type SizeName = keyof typeof SIZE_LIMITS;

function sizeError(text: string, name: SizeName): string | undefined {
  const { min, max } = SIZE_LIMITS[name];
  return parseSize(text, name) === null ? t("От {0} до {1} см", min, max) : undefined;
}

interface GlazingCalculatorProps {
  catalog: GlazingCatalog;
  /** Gets a one-line summary of the estimate as source text for the order. */
  onRequest: (summary: string) => void;
}

export function GlazingCalculator({ catalog, onRequest }: GlazingCalculatorProps) {
  useI18n();
  const [typeId, setTypeId] = useState(catalog.types[0]?.id);
  const [chosenKind, setChosenKind] = useState<GlazingKind>("warm");
  const [shape, setShape] = useState<BalconyShape>("straight");
  const [sizes, setSizes] = useState<Record<SizeName, string>>({
    width: "300",
    height: "150",
    depth: "80",
  });
  const [finishId, setFinishId] = useState(catalog.finishes[0]?.id);

  const type = catalog.types.find((item) => item.id === typeId);
  const finish = catalog.finishes.find((item) => item.id === finishId);
  if (!type || !finish) {
    return null;
  }

  // Some types are made only warm or only cold.
  const kind =
    type.prices[chosenKind] === undefined ? KINDS.find((item) => type.prices[item]) : chosenKind;
  const hasSides = shape !== "straight";
  const width = parseSize(sizes.width, "width");
  const height = parseSize(sizes.height, "height");
  const depth = hasSides ? parseSize(sizes.depth, "depth") : 0;
  const estimate =
    kind && width !== null && height !== null && depth !== null
      ? estimateGlazing({ shape, width, height, depth, type, kind, finish })
      : null;
  const shapeName = shapeOptions.find((option) => option.value === shape)?.label ?? "";

  function sizeField(name: SizeName, label: string) {
    return (
      <Field
        label={label}
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        value={sizes[name]}
        error={sizeError(sizes[name], name)}
        onChange={(event) => setSizes({ ...sizes, [name]: event.target.value })}
      />
    );
  }

  return (
    <Section title={t("Рассчитать стоимость")}>
      <div className="flex flex-col gap-5">
        <RadioChips
          label={t("Остекление")}
          options={catalog.types.map((item) => ({ value: item.id, label: item.name }))}
          value={type.id}
          onChange={setTypeId}
        />
        <div className="rounded-2xl bg-surface p-4">
          <p>{type.description}</p>
          <dl className="mt-3 grid gap-2 text-sm">
            {type.facts.map((fact) => (
              <div key={fact.name} className="sm:flex sm:gap-3">
                <dt className="shrink-0 text-muted sm:w-28">{fact.name}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <RadioChips
          label={t("Тип")}
          options={KINDS.map((item) => ({
            value: item,
            label: t(KIND_NAMES[item]),
            disabled: type.prices[item] === undefined,
          }))}
          value={kind ?? null}
          onChange={(value) => setChosenKind(value === "cold" ? "cold" : "warm")}
        />
        <p className="-mt-3 text-sm text-muted">
          {kind === "cold"
            ? t("Защищает от ветра, дождя и пыли, но не держит тепло зимой.")
            : t("Держит тепло вместе с утеплением стен и пола, лучше защищает от шума.")}
        </p>
        <RadioChips
          label={t("Форма балкона")}
          options={localize(shapeOptions)}
          value={shape}
          onChange={(value) =>
            setShape(shapeOptions.find((option) => option.value === value)?.value ?? "straight")
          }
        />
        <div className="flex gap-3">
          {sizeField("width", t("Ширина, см"))}
          {sizeField("height", t("Высота, см"))}
          {hasSides ? sizeField("depth", t("Бок, см")) : null}
        </div>
        <fieldset>
          <legend className="font-semibold">{t("Отделка")}</legend>
          {catalog.finishes.map((item) => (
            <OptionRow
              key={item.id}
              type="radio"
              name="finish"
              checked={item.id === finish.id}
              onChange={() => setFinishId(item.id)}
              trailing={item.price > 0 ? t("+{0} за м²", formatPrice(item.price)) : null}
            >
              {item.name}
            </OptionRow>
          ))}
        </fieldset>
        <div className="flex flex-col gap-3 rounded-2xl bg-tone-services p-4">
          <p role="status">
            {estimate ? (
              <>
                <span className="block text-2xl font-bold tracking-tight">
                  {t("Около {0}", formatPrice(estimate.total))}
                </span>
                <span className="block text-sm">
                  {t("{0} м², с установкой", formatNumber(estimate.area))}
                </span>
              </>
            ) : (
              t("Проверьте размеры, чтобы увидеть цену")
            )}
          </p>
          <p className="text-sm">{t("Расчёт предварительный. Точную цену назовёт замерщик.")}</p>
          <Button
            disabled={!estimate || !kind}
            className="self-start"
            onClick={() => {
              if (estimate && kind) {
                onRequest(
                  toSource([
                    type.name,
                    KIND_NAMES[kind].toLowerCase(),
                    `${shapeName.toLowerCase()} балкон`,
                    `${width} × ${height} см`,
                    ...(hasSides ? [`бок ${depth} см`] : []),
                    `отделка: ${finish.name}`,
                    `около ${priceToken(estimate.total)}`,
                  ]).join(", "),
                );
              }
            }}
          >
            {t("Вызвать замерщика")}
          </Button>
        </div>
      </div>
    </Section>
  );
}
