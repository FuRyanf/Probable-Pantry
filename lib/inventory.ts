import { PantryEventType, PantryItemSource, PantryItemStatus, type Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { normalizeName, titleize } from '@/lib/normalize';

export type PantryItemInput = {
  householdId: string;
  actorUserId?: string | null;
  source?: PantryItemSource;
  displayName: string;
  category?: string | null;
  quantityValue?: number | null;
  quantityUnit?: string | null;
  packCount?: number | null;
  location?: string | null;
  lowStockThreshold?: number | null;
  expiresAt?: string | null;
  notes?: string | null;
};

export async function listPantryItems(householdId: string) {
  return prisma.pantryItem.findMany({
    where: { householdId, status: PantryItemStatus.active },
    orderBy: [{ location: 'asc' }, { displayName: 'asc' }],
  });
}

export async function createPantryItem(input: PantryItemInput) {
  const item = await prisma.pantryItem.create({
    data: {
      householdId: input.householdId,
      canonicalName: normalizeName(input.displayName),
      displayName: titleize(input.displayName.trim()),
      category: input.category ?? null,
      quantityValue: input.quantityValue ?? null,
      quantityUnit: input.quantityUnit ?? null,
      packCount: input.packCount ?? null,
      location: input.location ?? null,
      lowStockThreshold: input.lowStockThreshold ?? null,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      notes: input.notes ?? null,
      source: input.source ?? PantryItemSource.manual,
    },
  });

  await logPantryEvent({
    householdId: input.householdId,
    pantryItemId: item.id,
    actorUserId: input.actorUserId,
    eventType: PantryEventType.created,
    source: input.source ?? PantryItemSource.manual,
    deltaJson: item as unknown as Prisma.InputJsonValue,
  });

  return item;
}

export async function updatePantryItem(id: string, householdId: string, patch: Partial<PantryItemInput>) {
  const existing = await prisma.pantryItem.findFirst({ where: { id, householdId } });
  if (!existing) throw new Error('Item not found');

  const updated = await prisma.pantryItem.update({
    where: { id },
    data: {
      ...(patch.displayName
        ? {
            displayName: titleize(patch.displayName.trim()),
            canonicalName: normalizeName(patch.displayName),
          }
        : {}),
      ...(patch.category !== undefined ? { category: patch.category } : {}),
      ...(patch.quantityValue !== undefined ? { quantityValue: patch.quantityValue } : {}),
      ...(patch.quantityUnit !== undefined ? { quantityUnit: patch.quantityUnit } : {}),
      ...(patch.packCount !== undefined ? { packCount: patch.packCount } : {}),
      ...(patch.location !== undefined ? { location: patch.location } : {}),
      ...(patch.lowStockThreshold !== undefined ? { lowStockThreshold: patch.lowStockThreshold } : {}),
      ...(patch.expiresAt !== undefined ? { expiresAt: patch.expiresAt ? new Date(patch.expiresAt) : null } : {}),
      ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
    },
  });

  await logPantryEvent({
    householdId,
    pantryItemId: id,
    actorUserId: patch.actorUserId,
    eventType: PantryEventType.updated,
    source: patch.source ?? PantryItemSource.manual,
    deltaJson: updated as unknown as Prisma.InputJsonValue,
  });

  return updated;
}

export async function consumePantryItem(id: string, householdId: string, amount?: number | null, actorUserId?: string | null, source: PantryItemSource = PantryItemSource.manual) {
  const existing = await prisma.pantryItem.findFirst({ where: { id, householdId } });
  if (!existing) throw new Error('Item not found');

  let data: Record<string, unknown> = {};

  if (typeof amount === 'number' && existing.quantityValue != null) {
    const nextQty = Math.max(0, existing.quantityValue - amount);
    data = {
      quantityValue: nextQty,
      status: nextQty === 0 ? PantryItemStatus.consumed : existing.status,
    };
  } else {
    data = { status: PantryItemStatus.consumed };
  }

  const updated = await prisma.pantryItem.update({ where: { id }, data });

  await logPantryEvent({
    householdId,
    pantryItemId: id,
    actorUserId,
    eventType: PantryEventType.consumed,
    source,
    deltaJson: updated as unknown as Prisma.InputJsonValue,
  });

  return updated;
}

export async function removePantryItem(id: string, householdId: string, actorUserId?: string | null, source: PantryItemSource = PantryItemSource.manual) {
  const existing = await prisma.pantryItem.findFirst({ where: { id, householdId } });
  if (!existing) throw new Error('Item not found');

  const updated = await prisma.pantryItem.update({
    where: { id },
    data: { status: PantryItemStatus.discarded },
  });

  await logPantryEvent({
    householdId,
    pantryItemId: id,
    actorUserId,
    eventType: PantryEventType.removed,
    source,
    deltaJson: updated as unknown as Prisma.InputJsonValue,
  });

  return updated;
}

export async function logPantryEvent({
  householdId,
  pantryItemId,
  actorUserId,
  eventType,
  source,
  deltaJson,
}: {
  householdId: string;
  pantryItemId?: string | null;
  actorUserId?: string | null;
  eventType: PantryEventType;
  source: PantryItemSource;
  deltaJson: Prisma.InputJsonValue;
}) {
  return prisma.pantryItemEvent.create({
    data: {
      householdId,
      pantryItemId: pantryItemId ?? null,
      actorUserId: actorUserId ?? null,
      eventType,
      source,
      deltaJson,
    },
  });
}

export async function findPantryItemsByName(householdId: string, rawName: string) {
  const canonicalName = normalizeName(rawName);
  return prisma.pantryItem.findMany({
    where: {
      householdId,
      status: PantryItemStatus.active,
      OR: [
        { canonicalName },
        { displayName: { contains: rawName } },
      ],
    },
    orderBy: { updatedAt: 'desc' },
  });
}
