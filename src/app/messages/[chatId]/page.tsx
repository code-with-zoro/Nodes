
import { ChatView } from '@/components/messages/chat-view';

interface ChatPageProps {
  params: {
    chatId: string;
  };
}

export default function ChatPage({ params }: ChatPageProps) {
  const { chatId } = params;
  return <ChatView chatId={chatId} />;
}
