import { notFound } from 'next/navigation';
import { ReviewCandidatesClient } from '@/components/review-candidates-client';
import { Card, EmptyState } from '@/components/ui';
import { prisma } from '@/lib/db';

export default async function PhotoReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const upload = await prisma.photoUpload.findUnique({
    where: { id },
    include: { candidates: true },
  });

  if (!upload) return notFound();

  return (
    <Card title="Review parsed candidates" subtitle="Accept, edit, or reject before committing inventory writes.">
      {upload.candidates.length ? (
        <ReviewCandidatesClient uploadId={upload.id} initialCandidates={upload.candidates} />
      ) : (
        <EmptyState title="No candidates yet" body="The parser output will land here once upload + parse endpoints are wired." />
      )}
    </Card>
  );
}
