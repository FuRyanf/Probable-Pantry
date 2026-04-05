"use client";

import { useMemo, useState } from 'react';
import { Badge, EmptyState, Stat } from '@/components/ui';

type Item = {
  id: string;
  displayName: string;
  quantityValue: number | null;
  quantityUnit: string | null;
  location: string | null;
  category: string | null;
  lowStockThreshold: number | null;
};

export function InventoryListClient({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('all');
  const [status, setStatus] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || item.displayName.toLowerCase().includes(q) || (item.category || '').toLowerCase().includes(q);
      const matchesLocation = location === 'all' || item.location === location;
      return matchesQuery && matchesLocation;
    });
  }, [items, query, location]);

  const lowStockCount = useMemo(() => items.filter((item) => item.lowStockThreshold != null && item.quantityValue != null && item.quantityValue <= item.lowStockThreshold).length, [items]);

  async function consume(id: string) {
    setStatus('Updating...');
    const response = await fetch(`/api/inventory/${id}/consume`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: 1 }) });
    if (!response.ok) {
      setStatus('Consume failed');
      return;
    }
    const { item } = await response.json();
    setItems((current) => current.filter((entry) => entry.id !== id || item.status === 'active').map((entry) => (entry.id === id ? item : entry)).filter((entry) => entry.status !== 'consumed'));
    setStatus('Updated');
  }

  async function remove(id: string) {
    setStatus('Removing...');
    const response = await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
    if (!response.ok) {
      setStatus('Remove failed');
      return;
    }
    setItems((current) => current.filter((item) => item.id !== id));
    setStatus('Removed');
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-3">
        <Stat label="Visible items" value={filtered.length} hint="Matches current search/filter" />
        <Stat label="Total tracked" value={items.length} hint="Across all storage locations" />
        <Stat label="Low stock" value={lowStockCount} hint="At or below threshold" />
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-col gap-3 md:flex-row">
            <input className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100" placeholder="Search inventory" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="all">All locations</option>
              <option value="pantry">Pantry</option>
              <option value="fridge">Fridge</option>
              <option value="freezer">Freezer</option>
              <option value="counter">Counter</option>
            </select>
          </div>
          <div className="text-sm text-slate-500">{status ?? 'Use search and location filters to cut the noise.'}</div>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length ? filtered.map((item) => {
          const isLow = item.lowStockThreshold != null && item.quantityValue != null && item.quantityValue <= item.lowStockThreshold;

          return (
            <div key={item.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-base font-semibold text-slate-900">{item.displayName}</div>
                  {isLow ? <Badge tone="warn">low stock</Badge> : <Badge tone="good">in stock</Badge>}
                  {item.location ? <Badge>{item.location}</Badge> : null}
                </div>
                <div className="text-sm text-slate-500">
                  {item.quantityValue ?? '—'} {item.quantityUnit ?? ''}
                  {item.category ? ` · ${item.category}` : ''}
                  {item.lowStockThreshold != null ? ` · threshold ${item.lowStockThreshold}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50" onClick={() => void consume(item.id)}>Use 1</button>
                <button className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100" onClick={() => void remove(item.id)}>Remove</button>
              </div>
            </div>
          );
        }) : (
          <EmptyState title="No matching items" body="Try a broader search or switch the location filter. If the pantry is actually empty, add a few basics and this screen gets a lot more useful." />
        )}
      </div>
    </div>
  );
}
