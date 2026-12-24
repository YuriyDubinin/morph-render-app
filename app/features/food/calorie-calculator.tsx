import { type FormEvent, useState } from "react";
import { Button } from "~/components/button";
import { Field } from "~/components/field";
import { RadioChips } from "~/components/radio-chips";
import { Section } from "~/components/section";
import type { Dish } from "~/data/types";
import {
  type Activity,
  activityOptions,
  closestByCalories,
  dailyCalories,
  LIMITS,
  parseMeasure,
} from "~/features/food/calories";
import { localize, t, useI18n } from "~/i18n/translate";
import { formatNumber } from "~/lib/format";

const sexOptions = [
  { value: "female", label: "Женский" },
  { value: "male", label: "Мужской" },
] as const;

const measures = [
  { name: "age", label: "Возраст, лет" },
  { name: "height", label: "Рост, см" },
  { name: "weight", label: "Вес, кг" },
] as const;

type MeasureName = keyof typeof LIMITS;

interface CalorieCalculatorProps {
  rations: Dish[];
  onSelect: (ration: Dish) => void;
}

/** The entered data stays in this component: it is never stored or sent anywhere. */
export function CalorieCalculator({ rations, onSelect }: CalorieCalculatorProps) {
  useI18n();
  const [sex, setSex] = useState<"female" | "male">("female");
  const [activity, setActivity] = useState<Activity>("light");
  const [texts, setTexts] = useState<Record<MeasureName, string>>({
    age: "",
    height: "",
    weight: "",
  });
  const [errors, setErrors] = useState<Partial<Record<MeasureName, boolean>>>({});
  const [calories, setCalories] = useState<number | null>(null);
  const ration = calories === null ? undefined : closestByCalories(rations, calories);

  function submit(event: FormEvent) {
    event.preventDefault();
    const age = parseMeasure(texts.age, "age");
    const height = parseMeasure(texts.height, "height");
    const weight = parseMeasure(texts.weight, "weight");

    setErrors({ age: age === null, height: height === null, weight: weight === null });
    setCalories(
      age !== null && height !== null && weight !== null
        ? dailyCalories({ sex, activity, age, height, weight })
        : null,
    );
  }

  return (
    <Section title={t("Сколько калорий нужно в день")}>
      <form
        noValidate
        onSubmit={submit}
        // An old result next to changed input would be misleading.
        onChange={() => setCalories(null)}
        className="flex flex-col gap-5 rounded-2xl bg-surface p-4 lg:p-6"
      >
        <RadioChips
          label={t("Пол")}
          options={localize(sexOptions)}
          value={sex}
          onChange={(value) => setSex(value === "male" ? "male" : "female")}
          className="[&>label]:bg-canvas"
        />
        <div className="flex gap-3">
          {measures.map(({ name, label }) => (
            <Field
              key={name}
              label={t(label)}
              inputMode="decimal"
              autoComplete="off"
              maxLength={5}
              value={texts[name]}
              error={
                errors[name] ? t("От {0} до {1}", LIMITS[name].min, LIMITS[name].max) : undefined
              }
              onChange={(event) => setTexts({ ...texts, [name]: event.target.value })}
              className="h-12 w-full rounded-lg border border-border bg-canvas px-3 text-base aria-invalid:border-danger"
            />
          ))}
        </div>
        <RadioChips
          label={t("Тренировки")}
          options={localize(activityOptions)}
          value={activity}
          onChange={(value) =>
            setActivity(activityOptions.find((option) => option.value === value)?.value ?? "low")
          }
          className="[&>label]:bg-canvas"
        />
        <Button type="submit" className="self-start">
          {t("Рассчитать")}
        </Button>
        <div role="status">
          {calories === null ? null : (
            <>
              <p className="text-2xl font-bold tracking-tight">
                {t("Около {0} ккал в день", formatNumber(calories))}
              </p>
              {ration ? (
                <p className="mt-1">
                  {t(
                    "Самый близкий по калориям: {0}, {1} ккал.",
                    ration.name,
                    formatNumber(ration.kcal),
                  )}
                </p>
              ) : null}
            </>
          )}
        </div>
        {ration ? (
          <Button
            variant="secondary"
            className="self-start bg-canvas"
            onClick={() => onSelect(ration)}
          >
            {t("Посмотреть рацион")}
          </Button>
        ) : null}
        <p className="text-sm text-muted">
          {t(
            "Расчёт ориентировочный: это потребность для поддержания веса у взрослых. Он не заменяет консультацию врача. Введённые данные не сохраняются.",
          )}
        </p>
      </form>
    </Section>
  );
}
