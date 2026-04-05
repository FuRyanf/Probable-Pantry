import Link from 'next/link';
import { Camera, ClipboardCheck, Sparkles } from 'lucide-react';
import { Card, EmptyState, Badge, SectionIntro, Stat } from '@/components/ui';
import { prisma } from '@/lib/db';
import { getDemoSession } from '@/lib/demo-session';

export default async function PhotosPage() {
  const session = getDemoSession();
  const uploads = await prisma.photoUpload.findMany({
    where: { householdId: session.householdId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return (
    <div className="space-y-6">
      <SectionIntro
        eyebrow="Photos"
        title="Turn a shelf photo into structured inventory without blindly trusting OCR sludge."
        body="Photo intake stays review-first. Generate a batch, inspect candidates, and only then confirm inventory changes. That keeps convenience high without letting garbage writes leak into the pantry." 
        action={<div className="inline-flex items-center gap-2 rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700"><Sparkles className="h-4 w-4 text-blue-600" /> Review before write</div>}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Recent uploads" value={uploads.length} hint="Latest photo batches in queue" />
        <Stat label="Workflow" value="Upload → Review → Confirm" hint="No direct writes from raw photo parse" />
        <Stat label="Current mode" value="Scaffolded" hint="Demo batch available for UI review" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.55fr]">
        <Card title="Photo intake" subtitle="Seed a demo review batch while parser wiring catches up." action={<div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600"><Camera className="h-3.5 w-3.5" /> Intake</div>}>
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 p-6 text-sm leading-6 text-slate-500">
            Upload parsing is still scaffolded, but the important product behavior is here already: photo-derived writes go through review before touching inventory.
          </div>
          <form action="/api/photos/demo-seed" method="post" className="mt-5">
            <button className="inline-flex items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:translate-y-[-1px]" type="submit">
              Create demo review batch
              <ClipboardCheck className="h-4 w-4" />
            </button>
          </form>
        </Card>

        <Card title="Recent uploads" subtitle="Review queue for parsed candidates and confirmation work.">
          {uploads.length ? (
            <div className="space-y-3">
              {uploads.map((upload) => (
                <div key={upload.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">{upload.originalFilename}</div>
                    <div className="mt-1 text-sm text-slate-500">Status: {upload.status}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone="brand">{upload.status}</Badge>
                    <Link className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100" href={`/photos/${upload.id}/review`}>
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No uploads yet" body="Once photo intake is wired, parsed candidates will show up here for review." />
          )}
        </Card>
      </div>
    </div>
  );
}
