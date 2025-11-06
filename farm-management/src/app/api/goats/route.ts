import { NextResponse } from "next/server";
import { addGoat, getFarmSnapshot } from "@/lib/store";
import { GoatInput } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getFarmSnapshot();
  return NextResponse.json({
    goats: snapshot.goats,
    genealogy: snapshot.genealogy,
    weightAnalytics: snapshot.weightAnalytics,
  });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<GoatInput>;

    if (
      !payload.name ||
      !payload.tag ||
      !payload.breed ||
      !payload.gender ||
      !payload.birthDate ||
      !payload.location
    ) {
      return NextResponse.json(
        { error: "Missing required goat registration fields." },
        { status: 400 },
      );
    }

    const goat = addGoat(payload as GoatInput);
    const snapshot = await getFarmSnapshot();

    return NextResponse.json(
      {
        goat,
        goats: snapshot.goats,
        genealogy: snapshot.genealogy,
        kpis: snapshot.kpis,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Goat registration error", error);
    return NextResponse.json(
      { error: "Failed to register goat." },
      { status: 500 },
    );
  }
}
