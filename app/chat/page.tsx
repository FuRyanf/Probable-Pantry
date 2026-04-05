import { MessageSquareText, Sparkles } from 'lucide-react';
import { ChatPanel } from '@/components/chat-panel';
import { Card, SectionIntro, Stat } from '@/components/ui';
import { prisma } from '@/lib/db';
import { getDemoSession } from '@/lib/demo-session';

export default async function ChatPage() {
  const session = getDemoSession();
  const messages = await prisma.chatMessage.findMany({
    where: { householdId: session.householdId },
    orderBy: { createdAt: 'asc' },
    take: 50,
    select: { id: true, role: true, content: true },
  });

  return (
    <div className="space-y-6">
      <SectionIntro
        eyebrow="Chat"
        title="Update the pantry like you’d text a competent roommate."
        body="Use natural language for adds, consumes, and quick questions. The point is speed: fewer forms, less bookkeeping, more signal."
        action={<div className="inline-flex items-center gap-2 rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700"><Sparkles className="h-4 w-4 text-blue-600" /> Chat-first workflow</div>}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Messages loaded" value={messages.length} hint="Recent household chat history" />
        <Stat label="Best for" value="Quick updates" hint="Adds, uses, and pantry questions" />
        <Stat label="Fallback" value="Inventory" hint="Use forms when you need precise entry" />
      </div>

      <Card title="Pantry chat" subtitle="A single conversational surface for updates and questions." action={<div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600"><MessageSquareText className="h-3.5 w-3.5" /> Live thread</div>}>
        <ChatPanel initialMessages={messages} />
      </Card>
    </div>
  );
}
