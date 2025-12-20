
import { ChatView } from '@/components/messages/chat-view';

interface ChatPageProps {
  params: {
    chatId: string;
  };
}

export default function ChatPage({ params }: ChatPageProps) {
  return <ChatView chatId={params.chatId} />;
}
