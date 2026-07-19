import { NextResponse } from "next/server";
import { verifyLearning } from "@/lib/demo/state";

export async function POST() {
  try {
    return NextResponse.json(verifyLearning());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Verification failed." },
      { status: 409 },
    );
  }
}
