import { MessageCircle } from "lucide-react";

import { EmptyState } from "~/components/states";
import { ConversationList } from "~/features/messages/conversation-list";
import { Page } from "~/shell/page";

export default function Messages() {
  return (
    <Page title="Сообщения">
      <div className="lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-8">
        <ConversationList />
        <div className="hidden place-items-center rounded-2xl border border-border lg:grid lg:min-h-96">
          <EmptyState icon={MessageCircle} title="Выберите диалог" />
        </div>
      </div>
    </Page>
  );
}
