import { PrismaClient, PantryItemSource, PantryEventType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'demo@pantry.local' },
    update: {},
    create: { email: 'demo@pantry.local', name: 'Demo User' },
  });

  const household = await prisma.household.upsert({
    where: { id: 'demo-household' },
    update: {},
    create: { id: 'demo-household', name: 'Demo Household' },
  });

  await prisma.householdMember.upsert({
    where: { householdId_userId: { householdId: household.id, userId: user.id } },
    update: {},
    create: { householdId: household.id, userId: user.id, role: 'owner' },
  });

  const items = [
    {
      canonicalName: 'oat milk',
      displayName: 'Oat Milk',
      category: 'dairy-alt',
      quantityValue: 1,
      quantityUnit: 'carton',
      location: 'fridge',
      lowStockThreshold: 1,
      source: PantryItemSource.manual,
    },
    {
      canonicalName: 'chickpeas',
      displayName: 'Chickpeas',
      category: 'canned',
      quantityValue: 2,
      quantityUnit: 'can',
      location: 'pantry',
      lowStockThreshold: 2,
      source: PantryItemSource.manual,
    },
  ];

  for (const item of items) {
    const created = await prisma.pantryItem.create({
      data: {
        householdId: household.id,
        ...item,
      },
    });

    await prisma.pantryItemEvent.create({
      data: {
        householdId: household.id,
        pantryItemId: created.id,
        eventType: PantryEventType.created,
        deltaJson: created,
        source: item.source,
        actorUserId: user.id,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
