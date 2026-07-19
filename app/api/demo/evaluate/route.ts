import { NextResponse } from "next/server";
import { testTargetRequest } from "@/lib/demo/state";

export async function POST() {
  return NextResponse.json(testTargetRequest());
}
