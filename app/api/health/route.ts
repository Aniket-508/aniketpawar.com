import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export const GET = () =>
  NextResponse.json(
    { status: "ok" },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      },
    }
  );
