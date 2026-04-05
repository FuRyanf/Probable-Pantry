import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error: 'Photo upload wiring is scaffold-only right now. Next step is multipart upload + storage + parse job creation.',
    },
    { status: 501 }
  );
}
