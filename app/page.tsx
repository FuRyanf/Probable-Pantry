import Link from 'next/link';
import { ArrowRight, MessageSquareText, Package2, ShoppingCart } from 'lucide-react';
import { Badge, Card, EmptyState, SectionIntro, Stat } from '@/components/ui';
import { getDemoSession } from '@/lib/demo-session';
import { getRecommendations } from '@/lib/recommendations';
import { formatDate } from '@/lib/time';

export default async function DashboardPage() {
  const session = getDemoSession();
  const recs = await getRecommendations(session.householdId);

  return (
    <div className="space-y-6">
      <SectionIntro
        eyebrow="Overview"
        title="Keep the pantry current without turning it into admin work."
        body="See what needs attention, what’s running low, and what to cook next — then jump straight into inventory, chat, or photo review without context switching."
        action={
          <div className="flex flex-wrap gap-3">
            <Link href="/chat" className="inline-flex items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:translate-y-[-1px]">
              Open chat
              <MessageSquareText className="h-4 w-4" />
            </Link>
            <Link href="/inventory" className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
              View inventory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Use soon" value={recs.useSoon.length} hint="Items close to expiry" />
        <Stat label="Low stock" value={recs.lowStock.length} hint="Worth restocking soon" />
        <Stat label="Meal ideas" value={recs.meals.length} hint="Suggestions based on what you already have" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1.1fr_1.25fr]">
        <Card title="Use soon" subtitle="Things worth using before they get weird." action={<Badge tone="warn">Attention</Badge>}>
          <div className="space-y-3">
            {recs.useSoon.length ? recs.useSoon.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div>
                  <div className="font-semibold text-slate-900">{item.displayName}</div>
                  <div className="mt-1 text-sm text-slate-500">Expires {formatDate(item.expiresAt)}</div>
                </div>
                <Badge tone="warn">soon</Badge>
              </div>
            )) : <EmptyState title="Nothing urgent" body="No active items are flagged as expiring soon." />}
          </div>
        </Card>

        <Card title="Low stock" subtitle="Stuff you’re close to running out of." action={<Badge tone="brand">Restock</Badge>}>
          <div className="space-y-3">
            {recs.lowStock.length ? recs.lowStock.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div>
                  <div className="font-semibold text-slate-900">{item.displayName}</div>
                  <div className="mt-1 text-sm text-slate-500">{item.quantityValue ?? '—'} {item.quantityUnit ?? ''}</div>
                </div>
                <Badge tone="warn">low</Badge>
              </div>
            )) : <EmptyState title="Stock looks fine" body="Nothing has crossed a low-stock threshold yet." />}
          </div>
        </Card>

        <Card title="Suggestions" subtitle="Practical next moves from what’s already in the house.">
          <div className="space-y-5">
            <div className="space-y-3">
              {recs.meals.length ? recs.meals.map((meal) => (
                <div key={meal.name} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Package2 className="h-4 w-4 text-blue-600" />
                    <div className="font-semibold">{meal.name}</div>
                  </div>
                  <div className="mt-2 text-sm leading-6 text-slate-500">
                    {meal.missingOptional.length ? `Nice-to-have: ${meal.missingOptional.join(', ')}` : 'You already have enough to wing it.'}
                  </div>
                </div>
              )) : <EmptyState title="Need more pantry signal" body="Add more items before meal suggestions get useful." />}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShoppingCart className="h-4 w-4 text-blue-600" />
                Shopping ideas
              </div>
              {recs.shopping.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {recs.shopping.map((item) => <Badge key={item}>{item}</Badge>)}
                </div>
              ) : (
                <div className="mt-2 text-sm text-slate-500">No obvious shopping suggestions right now.</div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
