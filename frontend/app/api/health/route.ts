import { NextResponse } from "next/server";

const BACKEND_URL = process.env.FLOATCHAT_API_URL ?? "http://127.0.0.1:8000";

export async function GET() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${BACKEND_URL}/health`, {
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(
        { online: false, detail: `Backend returned ${res.status}` },
        { status: 200 }
      );
    }

    const data = await res.json();
    return NextResponse.json({ online: data?.status === "ok" });
  } catch {
    return NextResponse.json(
      {
        online: false,
        detail: "Agent API offline. Start it with: uvicorn floatchat.api.main:app --reload",
      },
      { status: 200 }
    );
  }
}
