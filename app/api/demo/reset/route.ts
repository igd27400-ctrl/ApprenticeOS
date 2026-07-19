import { NextResponse } from "next/server";
import { resetDemo } from "@/lib/demo/state";

export async function POST() {
  return NextResponse.json(resetDemo());
}
