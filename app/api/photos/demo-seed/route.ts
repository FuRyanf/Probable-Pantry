import { NextResponse } from 'next/server';
import { PhotoUploadStatus } from '@prisma/client';
import { prisma } from '@/lib/db';
import { getDemoSession } from '@/lib/demo-session';
import { mockParsePhoto } from '@/lib/photo-pipeline';

export async function POST() {
  const session = getDemoSession();

  const upload = await prisma.photoUpload.create({
    data: {
      householdId: session.householdId,
      originalFilename: 'demo-groceries.jpg',
      storageKey: 'demo/demo-groceries.jpg',
      status: PhotoUploadStatus.review_ready,
    },
  });

  const drafts = await mockParsePhoto(upload.storageKey);

  await prisma.photoCandidate.createMany({
    data: drafts.map((candidate) => ({
      photoUploadId: upload.id,
      householdId: session.householdId,
      candidateName: candidate.candidateName,
      canonicalName: candidate.canonicalName ?? null,
      quantityValue: candidate.quantityValue ?? null,
      quantityUnit: candidate.quantityUnit ?? null,
      location: candidate.location ?? null,
      confidence: candidate.confidence ?? null,
      rawJson: candidate,
    })),
  });

  return NextResponse.json({ uploadId: upload.id }, { status: 201 });
}
