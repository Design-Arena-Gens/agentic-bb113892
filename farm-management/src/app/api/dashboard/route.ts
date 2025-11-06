import { NextResponse } from "next/server";
import { getFarmSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getFarmSnapshot();
  return NextResponse.json(snapshot);
}
