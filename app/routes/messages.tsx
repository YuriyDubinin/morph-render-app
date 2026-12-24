import { MessageCircle } from "lucide-react";
import { EmptyState } from "~/components/states";
import { ConversationList } from "~/features/messages/conversation-list";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";

export default function Messages() {
  useI18n();
  return (
    <Page title={t("Сообщения")}>
      <div className="lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-8">
        <ConversationList />
        <div className="hidden place-items-center rounded-2xl border border-border lg:grid lg:min-h-96">
          <EmptyState icon={MessageCircle} title={t("Выберите диалог")} />
        </div>
      </div>
    </Page>
  );
}
