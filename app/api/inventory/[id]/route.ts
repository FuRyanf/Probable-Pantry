import { NextResponse } from 'next/server';
import { getDemoSession } from '@/lib/demo-session';
import { removePantryItem, updatePantryItem } from '@/lib/inventory';
import { pantryItemSchema } from '@/lib/validators';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = getDemoSession();
  const { id } = await context.params;
  const json = await request.json();
  const parsed = pantryItemSchema.partial().safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const item = await updatePantryItem(id, session.householdId, {
    actorUserId: null,
    source: 'manual',
    ...parsed.data,
  });

  return NextResponse.json({ item });
}

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  const session = getDemoSession();
  const { id } = await context.params;
  const item = await removePantryItem(id, session.householdId, null, 'manual');
  return NextResponse.json({ item });
}
