import { QueryView, Skeleton } from "~/components/states";
import { usePhotoCredits } from "~/data/queries";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";

const linkClass = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";

export default function Credits() {
  useI18n();
  const credits = usePhotoCredits();

  return (
    <Page title={t("Авторы фотографий")} backTo="/profile" className="max-w-3xl">
      <p>
        {t(
          "Фотографии взяты из открытых источников по свободным лицензиям. Мы изменили их размер и формат, часть кадрировали, с некоторых убрали логотипы. Люди и места на снимках не связаны с приложением.",
        )}
      </p>
      <QueryView query={credits} skeleton={<Skeleton className="h-96" />}>
        {(list) => (
          <ul className="divide-y divide-border">
            {list.map((credit) => (
              <li key={credit.id} className="py-2 text-sm">
                <a href={credit.page} rel="noreferrer" target="_blank" className={linkClass}>
                  {credit.title}
                </a>
                <p className="text-muted">
                  {t(credit.author)},{" "}
                  {credit.licenseUrl ? (
                    <a
                      href={credit.licenseUrl}
                      rel="noreferrer"
                      target="_blank"
                      className={linkClass}
                    >
                      {credit.license}
                    </a>
                  ) : (
                    credit.license
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </Page>
  );
}
