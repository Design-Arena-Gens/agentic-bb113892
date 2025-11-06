import { NextResponse } from "next/server";
import { createTask, getFarmSnapshot } from "@/lib/store";
import { TaskInput } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getFarmSnapshot();
  return NextResponse.json({
    tasks: snapshot.tasks,
    staff: snapshot.staff,
  });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<TaskInput>;
    if (
      !payload.title ||
      !payload.description ||
      !payload.priority ||
      !payload.dueDate ||
      !payload.assignedTo ||
      !payload.category
    ) {
      return NextResponse.json(
        { error: "Task requires title, description, priority, dueDate, category and assignedTo." },
        { status: 400 },
      );
    }


    const task = createTask(payload as TaskInput);
    const snapshot = await getFarmSnapshot();

    return NextResponse.json(
      {
        task,
        tasks: snapshot.tasks,
        alerts: snapshot.alerts,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Task creation error", error);
    return NextResponse.json(
      { error: "Failed to create task." },
      { status: 500 },
    );
  }
}
