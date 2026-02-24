import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch('https://www.google.com');
    return NextResponse.json({ ok: res.ok, status: res.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
