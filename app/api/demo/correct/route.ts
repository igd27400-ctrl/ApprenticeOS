import { NextResponse } from "next/server";
import { saveExpertCorrection } from "@/lib/demo/state";

export async function POST() {
  return NextResponse.json(await saveExpertCorrection());
}
