import { NextResponse } from "next/server";
import { repairPolicy } from "@/lib/demo/state";

export async function POST() {
  try {
    return NextResponse.json(repairPolicy());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Repair failed." },
      { status: 409 },
    );
  }
}
