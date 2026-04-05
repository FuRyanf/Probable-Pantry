import { InventoryForm } from '@/components/inventory-form';
import { InventoryListClient } from '@/components/inventory-list-client';
import { Card, EmptyState, SectionIntro, Stat } from '@/components/ui';
import { getDemoSession } from '@/lib/demo-session';
import { listPantryItems } from '@/lib/inventory';

export default async function InventoryPage() {
  const session = getDemoSession();
  const items = await listPantryItems(session.householdId);

  return (
    <div className="space-y-6">
      <SectionIntro
        eyebrow="Inventory"
        title="See what’s in the house, add what’s missing, and clean up the obvious mess fast."
        body="This is the operational view: quick add on the left, browse and act on current stock on the right. Search and location filters keep it from turning into a junk drawer."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Tracked items" value={items.length} hint="Active inventory entries" />
        <Stat label="Locations" value="Pantry · Fridge · Freezer" hint="Filter by where things actually live" />
        <Stat label="Fast action" value="Use or remove" hint="Common cleanup paths are one click" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.55fr]">
        <Card title="Add item" subtitle="Fast manual entry for when chat is overkill.">
          <InventoryForm />
        </Card>

        <Card title="Current inventory" subtitle="Browse active pantry items, then use or remove them inline.">
          {items.length ? (
            <InventoryListClient initialItems={items} />
          ) : (
            <EmptyState title="Inventory is empty" body="Add a few items and the rest of the app starts making sense." />
          )}
        </Card>
      </div>
    </div>
  );
}
