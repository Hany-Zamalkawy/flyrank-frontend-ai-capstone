import { ChatInterface } from "@/components/chat/ChatInterface";
import { getAIConfigStatus } from "@/lib/ai/config";

export const dynamic = "force-dynamic";

interface ChatPageProps {
  searchParams: Promise<{ prompt?: string | string[] }>;
}

export default async function ChatPage({ searchParams }: ChatPageProps) {
  const configStatus = getAIConfigStatus();
  const params = await searchParams;
  const rawPrompt = Array.isArray(params.prompt)
    ? params.prompt[0]
    : params.prompt;
  const initialPrompt = rawPrompt?.trim().slice(0, 500) || "";

  return (
    <ChatInterface configStatus={configStatus} initialPrompt={initialPrompt} />
  );
}
