import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    // Simply echo back with a timestamp for demo purposes
    return NextResponse.json({ ok: true, receivedAt: new Date().toISOString(), data });
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }
}
