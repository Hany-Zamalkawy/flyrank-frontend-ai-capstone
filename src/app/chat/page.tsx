import { ChatInterface } from "@/components/chat/ChatInterface";
import { getAIConfigStatus } from "@/lib/ai/config";

export const dynamic = "force-dynamic";

export default function ChatPage() {
  const configStatus = getAIConfigStatus();
  return <ChatInterface configStatus={configStatus} />;
}
