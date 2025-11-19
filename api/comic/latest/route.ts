import { NextResponse } from 'next/server';
import { getComicWithLikes } from '../../../services/xkcdService';

export async function GET() {
  try {
    const comic = await getComicWithLikes();
    return NextResponse.json(comic);
  } catch (error) {
    console.error('Error fetching latest comic:', error);
    return NextResponse.json({ error: 'Failed to fetch latest comic' }, { status: 500 });
  }
}