import { NextResponse } from 'next/server';
import { NEW_ORIGIN } from '../../moved';

// 舊網站的 API 都停用了（排盤、AI、推播改由新網站處理）。
// 還開著舊頁面或舊 App 的人呼叫時，回 410 並告訴他新網址
function gone() {
  return NextResponse.json({ error: '命格貓已搬到新網址', movedTo: NEW_ORIGIN }, { status: 410 });
}

export const GET = gone;
export const POST = gone;
export const PUT = gone;
export const PATCH = gone;
export const DELETE = gone;
