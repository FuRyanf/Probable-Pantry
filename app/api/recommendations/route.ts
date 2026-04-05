import { NextResponse } from 'next/server';
import { getDemoSession } from '@/lib/demo-session';
import { getRecommendations } from '@/lib/recommendations';

export async function GET() {
  const session = getDemoSession();
  const data = await getRecommendations(session.householdId);
  return NextResponse.json(data);
}
