import { NextResponse } from 'next/server';
import { getDemoSession } from '@/lib/demo-session';
import { consumePantryItem } from '@/lib/inventory';
import { consumeSchema } from '@/lib/validators';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = getDemoSession();
  const { id } = await context.params;
  const json = await request.json().catch(() => ({}));
  const parsed = consumeSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const item = await consumePantryItem(id, session.householdId, parsed.data.amount ?? 1, null, 'manual');
  return NextResponse.json({ item });
}
