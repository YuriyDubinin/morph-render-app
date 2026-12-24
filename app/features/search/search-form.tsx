import { useState } from "react";
import { useNavigate } from "react-router";

import { SearchField } from "~/components/search-field";

/** Desktop header search: opens the results page on Enter. */
export function SearchForm() {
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
          label="Поиск по всем сервисам"
          placeholder="Еда, товары, услуги"
          value={query}
          onChange={setQuery}
        />
      </form>
    </search>
  );
}
