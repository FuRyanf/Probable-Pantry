"use client";

import { useState } from 'react';
import { Plus } from 'lucide-react';

const initialState = {
  displayName: '',
  quantityValue: '',
  quantityUnit: '',
  location: 'pantry',
  category: '',
  lowStockThreshold: '',
};

export function InventoryForm() {
  const [form, setForm] = useState(initialState);
  const [status, setStatus] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('Saving...');

    const payload = {
      displayName: form.displayName,
      quantityValue: form.quantityValue ? Number(form.quantityValue) : null,
      quantityUnit: form.quantityUnit || null,
      location: form.location || null,
      category: form.category || null,
      lowStockThreshold: form.lowStockThreshold ? Number(form.lowStockThreshold) : null,
    };

    const response = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      setStatus('Save failed');
      return;
    }

    setForm(initialState);
    setStatus('Saved. Refresh to see the new item.');
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium text-slate-700">Item name</span>
          <input className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" placeholder="Item name" value={form.displayName} onChange={(e) => setForm((s) => ({ ...s, displayName: e.target.value }))} required />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Quantity</span>
          <input className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" placeholder="2" value={form.quantityValue} onChange={(e) => setForm((s) => ({ ...s, quantityValue: e.target.value }))} />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Unit</span>
          <input className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" placeholder="can, carton, lb" value={form.quantityUnit} onChange={(e) => setForm((s) => ({ ...s, quantityUnit: e.target.value }))} />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Location</span>
          <select className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" value={form.location} onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))}>
            <option value="pantry">Pantry</option>
            <option value="fridge">Fridge</option>
            <option value="freezer">Freezer</option>
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Category</span>
          <input className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" placeholder="Beans, dairy, snacks..." value={form.category} onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))} />
        </label>
        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium text-slate-700">Low stock threshold</span>
          <input className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" placeholder="Warn me below this amount" value={form.lowStockThreshold} onChange={(e) => setForm((s) => ({ ...s, lowStockThreshold: e.target.value }))} />
        </label>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-medium text-slate-800">Manual entry still matters.</div>
          <div className="mt-1 text-sm text-slate-500">Use this for exact quantities or when chat/photo input would be slower.</div>
        </div>
        <div className="flex items-center gap-3">
          {status && <span className="text-sm text-slate-500">{status}</span>}
          <button className="inline-flex items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:translate-y-[-1px]" type="submit"><Plus className="h-4 w-4" />Add item</button>
        </div>
      </div>
    </form>
  );
}
