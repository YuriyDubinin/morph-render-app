import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "~/components/icon-button";
import { useConversation, useMarkConversationRead, useSendMessage } from "~/data/queries";
import type { Conversation } from "~/data/types";
import { ConversationList } from "~/features/messages/conversation-list";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page } from "~/shell/page";
import { useToast } from "~/stores/toast";

import type { Route } from "./+types/conversation";

export default function ConversationPage({ params }: Route.ComponentProps) {
  useI18n();
  const conversation = useConversation(params.conversationId);

  return conversation.data ? (
    <ConversationView key={conversation.data.id} conversation={conversation.data} />
  ) : (
    <EntityFallback query={conversation} backTo="/messages" notFoundTitle={t("Диалог не найден")} />
  );
}

function ConversationView({ conversation }: { conversation: Conversation }) {
  useI18n();
  const { mutate: markRead } = useMarkConversationRead();
  const endRef = useRef<HTMLDivElement>(null);
  const messageCount = conversation.messages.length;
  const hasUnread = conversation.unread > 0;

  useEffect(() => {
    if (hasUnread) {
      markRead(conversation.id);
    }
  }, [hasUnread, conversation.id, markRead]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new message scrolls the chat down
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messageCount]);

  return (
    <Page title={conversation.name} backTo="/messages" className="lg:min-h-0">
      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-8">
        <div className="hidden lg:block">
          <ConversationList />
        </div>
        <div className="flex flex-1 flex-col lg:min-h-[32rem] lg:rounded-2xl lg:border lg:border-border lg:p-6">
          <p className="mb-4 text-center text-sm text-muted">{conversation.role}</p>
          <ul
            aria-label={t("Переписка")}
            aria-live="polite"
            className="flex flex-1 flex-col gap-2 pb-4"
          >
            {conversation.messages.map((message) => (
              <li
                key={message.id}
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-2",
                  message.own ? "self-end bg-accent text-on-accent" : "self-start bg-surface",
                )}
              >
                <span className="sr-only">
                  {message.own ? t("Вы: ") : `${conversation.name}: `}
                </span>
                <span className="[overflow-wrap:anywhere]">{message.text}</span>
                <span className="ml-2 text-xs opacity-80">{message.time}</span>
              </li>
            ))}
          </ul>
          <div ref={endRef} className="scroll-mb-24" />
          <MessageForm conversationId={conversation.id} />
        </div>
      </div>
    </Page>
  );
}

function MessageForm({ conversationId }: { conversationId: string }) {
  useI18n();
  const [text, setText] = useState("");
  const sendMessage = useSendMessage(conversationId);
  const showToast = useToast((state) => state.show);
  const trimmed = text.trim();

  return (
    <form
      data-bottom-bar="edge"
      className="sticky bottom-0 -mx-4 flex items-center gap-2 border-t border-border bg-canvas px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:static lg:m-0 lg:border-0 lg:p-0"
      onSubmit={(event) => {
        event.preventDefault();
        if (!trimmed || sendMessage.isPending) {
          return;
        }
        sendMessage.mutate(trimmed, {
          onSuccess: () => setText(""),
          onError: () => showToast(t("Сообщение не отправлено, попробуйте ещё раз")),
        });
      }}
    >
      <input
        aria-label={t("Сообщение")}
        placeholder={t("Сообщение")}
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-12 min-w-0 flex-1 rounded-full border border-border bg-surface px-4 text-base placeholder:text-muted"
      />
      <IconButton
        type="submit"
        label={t("Отправить")}
        icon={<Send />}
        disabled={!trimmed || sendMessage.isPending}
        className="bg-accent text-on-accent [&_svg]:size-5"
      />
    </form>
  );
}
