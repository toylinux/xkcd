import { NextRequest, NextResponse } from 'next/server';
import { getComicWithLikes, likeComic, getRandomComic } from '../../../services/xkcdService';

export async function GET(request: NextRequest, { params }: { params: { num: string } }) {
  try {
    let comic;
    
    if (params.num === 'random') {
      // 获取随机漫画
      comic = await getRandomComic();
    } else {
      // 获取指定编号的漫画
      const num = parseInt(params.num);
      if (isNaN(num) || num < 1) {
        return NextResponse.json({ error: 'Invalid comic number' }, { status: 400 });
      }
      comic = await getComicWithLikes(num);
    }
    
    return NextResponse.json(comic);
  } catch (error) {
    console.error('Error fetching comic:', error);
    return NextResponse.json({ error: 'Failed to fetch comic' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { num: string } }) {
  try {
    const num = parseInt(params.num);
    if (isNaN(num) || num < 1) {
      return NextResponse.json({ error: 'Invalid comic number' }, { status: 400 });
    }
    
    const newLikesCount = await likeComic(num);
    return NextResponse.json({ likes: newLikesCount });
  } catch (error) {
    console.error('Error liking comic:', error);
    return NextResponse.json({ error: 'Failed to like comic' }, { status: 500 });
  }
}