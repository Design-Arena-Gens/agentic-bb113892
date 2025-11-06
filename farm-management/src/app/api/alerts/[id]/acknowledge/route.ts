import { NextResponse } from "next/server";
import { acknowledgeAlert, getFarmSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(_: Request, context: any) {
  const { params } = context as { params: { id: string } };
  try {
    const alert = acknowledgeAlert(params.id);
    const snapshot = await getFarmSnapshot();

    return NextResponse.json({
      alert,
      alerts: snapshot.alerts,
    });
  } catch (error) {
    console.error("Alert acknowledgement error", error);
    return NextResponse.json(
      { error: "Failed to acknowledge alert." },
      { status: 500 },
    );
  }
}
