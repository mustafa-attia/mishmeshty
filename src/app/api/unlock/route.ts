import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const secret = process.env.EXPERIENCE_PASSWORD;

  if (!secret) {
    return NextResponse.json(
      { error: "The experience password is not configured." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null) as { password?: string } | null;

  if (!body?.password || body.password !== secret) {
    return NextResponse.json(
      { error: "Oops! That's not quite right. Try again." },
      { status: 401 },
    );
  }

  return NextResponse.json({ ok: true, message: "Welcome, Mishmeshti ❤️" });
}
