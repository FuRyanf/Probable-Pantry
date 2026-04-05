import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getDemoSession } from '@/lib/demo-session';
import { handleChatMessage } from '@/lib/chat';
import { chatRequestSchema } from '@/lib/validators';

export async function GET() {
  const session = getDemoSession();
  const messages = await prisma.chatMessage.findMany({
    where: { householdId: session.householdId },
    orderBy: { createdAt: 'asc' },
    take: 50,
  });

  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  const session = getDemoSession();
  const json = await request.json();
  const parsed = chatRequestSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await handleChatMessage({
    householdId: session.householdId,
    userId: null,
    message: parsed.data.message,
  });

  return NextResponse.json(result);
}
