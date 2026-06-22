import { NextRequest, NextResponse } from "next/server";
import { login, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  const token = await login(username, password);
  if (!token) {
    return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 });
  }
  await setSessionCookie(token);
  return NextResponse.json({ success: true });
}
