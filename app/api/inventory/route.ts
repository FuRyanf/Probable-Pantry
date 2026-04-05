import { NextResponse } from 'next/server';
import { getDemoSession } from '@/lib/demo-session';
import { createPantryItem, listPantryItems } from '@/lib/inventory';
import { pantryItemSchema } from '@/lib/validators';

export async function GET() {
  const session = getDemoSession();
  const items = await listPantryItems(session.householdId);
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = getDemoSession();
  const json = await request.json();
  const parsed = pantryItemSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const item = await createPantryItem({
    householdId: session.householdId,
    actorUserId: null,
    source: 'manual',
    ...parsed.data,
  });

  return NextResponse.json({ item }, { status: 201 });
}
