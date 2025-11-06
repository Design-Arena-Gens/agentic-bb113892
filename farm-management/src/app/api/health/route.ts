import { NextResponse } from "next/server";
import { addHealthRecord, getFarmSnapshot } from "@/lib/store";
import { HealthRecordInput } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getFarmSnapshot();
  return NextResponse.json({
    healthRecords: snapshot.healthRecords,
    vaccinations: snapshot.vaccinations,
  });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<HealthRecordInput>;

    if (!payload.goatId || !payload.diagnosis || !payload.treatment) {
      return NextResponse.json(
        { error: "Health record requires goatId, diagnosis, and treatment." },
        { status: 400 },
      );
    }

    const record = addHealthRecord(payload as HealthRecordInput);
    const snapshot = await getFarmSnapshot();

    return NextResponse.json(
      {
        record,
        healthRecords: snapshot.healthRecords,
        alerts: snapshot.alerts,
        tasks: snapshot.tasks,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Health record error", error);
    return NextResponse.json(
      { error: "Failed to record health intervention." },
      { status: 500 },
    );
  }
}
