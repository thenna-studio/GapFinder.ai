import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { password } = await request.json();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPassword && password === adminPassword) {
    return NextResponse.json({ authorized: true }, { status: 200 });
  }
  return NextResponse.json({ authorized: false, error: 'Invalid admin password' }, { status: 401 });
}
