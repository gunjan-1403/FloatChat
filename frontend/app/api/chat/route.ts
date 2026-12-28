import { NextResponse } from "next/server";

const BACKEND_URL = process.env.FLOATCHAT_API_URL ?? "http://127.0.0.1:8000";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { message?: string; region?: string };
    const message = body?.message?.trim();

    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const res = await fetch(`${BACKEND_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        region: body.region && body.region !== "all" ? body.region : null,
      }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail =
        typeof data?.detail === "string"
          ? data.detail
          : `Backend error (${res.status})`;
      return NextResponse.json({ error: detail }, { status: res.status });
    }

    return NextResponse.json({ answer: data.answer });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not reach the FloatChat Python API at " +
          BACKEND_URL +
          ". Run `uvicorn floatchat.api.main:app --reload` in the repo root.",
      },
      { status: 503 }
    );
  }
}
