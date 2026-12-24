import { useState } from "react";
import { useNavigate } from "react-router";
import { SearchField } from "~/components/search-field";
import { t, useI18n } from "~/i18n/translate";

/** Desktop header search: opens the results page on Enter. */
export function SearchForm() {
  useI18n();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  return (
    <search>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const text = query.trim();
          void navigate(text ? `/search?q=${encodeURIComponent(text)}` : "/search", {
            viewTransition: true,
          });
        }}
      >
        <SearchField
          label={t("Поиск по всем сервисам")}
          placeholder={t("Еда, товары, услуги, отели")}
          value={query}
          onChange={setQuery}
        />
      </form>
    </search>
  );
}
