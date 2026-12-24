import { NavLink } from "react-router";
import { QueryView, Skeleton } from "~/components/states";
import { useConversations } from "~/data/queries";
import { t, useI18n } from "~/i18n/translate";

export function ConversationList() {
  useI18n();
  const conversations = useConversations();

  return (
    <QueryView query={conversations} skeleton={<Skeleton className="h-72" />}>
      {(list) => (
        <ul>
          {list.map((conversation) => (
            <li key={conversation.id}>
              <NavLink
                to={`/messages/${conversation.id}`}
                viewTransition
                className="flex min-h-18 items-center gap-3 rounded-xl px-2 -outline-offset-2 aria-[current=page]:bg-surface"
              >
                <span
                  aria-hidden="true"
                  className="grid size-12 shrink-0 place-items-center rounded-full bg-tone-shop font-semibold"
                >
                  {conversation.name.charAt(0)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{conversation.name}</span>
                  <span className="block truncate text-sm text-muted">
                    {conversation.messages.at(-1)?.text}
                  </span>
                </span>
                {conversation.unread > 0 ? (
                  <span className="min-w-6 rounded-full bg-accent px-1.5 text-center text-sm leading-6 font-semibold text-on-accent">
                    <span className="sr-only">{t("Новых:")} </span>
                    {conversation.unread}
                  </span>
                ) : null}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </QueryView>
  );
}
