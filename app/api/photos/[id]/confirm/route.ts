import { NextResponse } from 'next/server';
import { PhotoCandidateReviewStatus, PhotoUploadStatus } from '@prisma/client';
import { prisma } from '@/lib/db';
import { getDemoSession } from '@/lib/demo-session';
import { createPantryItem } from '@/lib/inventory';

type CandidatePayload = {
  id: string;
  candidateName: string;
  quantityValue?: number | null;
  quantityUnit?: string | null;
  location?: string | null;
  reviewStatus?: string;
};

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = getDemoSession();
  const { id } = await context.params;
  const body = await request.json();
  const candidates = (body.candidates ?? []) as CandidatePayload[];

  const upload = await prisma.photoUpload.findFirst({
    where: { id, householdId: session.householdId },
  });

  if (!upload) {
    return NextResponse.json({ error: 'Upload not found' }, { status: 404 });
  }

  let createdCount = 0;

  for (const candidate of candidates) {
    const nextStatus = candidate.reviewStatus === 'rejected' ? PhotoCandidateReviewStatus.rejected : PhotoCandidateReviewStatus.accepted;

    await prisma.photoCandidate.update({
      where: { id: candidate.id },
      data: {
        candidateName: candidate.candidateName,
        quantityValue: candidate.quantityValue ?? null,
        quantityUnit: candidate.quantityUnit ?? null,
        location: candidate.location ?? null,
        reviewStatus: nextStatus,
      },
    });

    if (nextStatus !== PhotoCandidateReviewStatus.rejected) {
      await createPantryItem({
        householdId: session.householdId,
        actorUserId: null,
        source: 'photo',
        displayName: candidate.candidateName,
        quantityValue: candidate.quantityValue ?? null,
        quantityUnit: candidate.quantityUnit ?? null,
        location: candidate.location ?? null,
      });
      createdCount += 1;
    }
  }

  await prisma.photoUpload.update({
    where: { id: upload.id },
    data: { status: PhotoUploadStatus.confirmed },
  });

  return NextResponse.json({ ok: true, createdCount });
}
