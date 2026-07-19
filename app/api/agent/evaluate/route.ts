import { NextResponse } from "next/server";
import { z } from "zod";
import { loadPolicy } from "@/lib/engine/policy-loader";
import { evaluateWithAvailableMode } from "@/lib/openai/analyzer";

const requestSchema = z.object({
  message: z.string().min(1).max(5000),
  policyVersion: z.enum(["v1", "v2"]).default("v2"),
});

export async function POST(request: Request) {
  try {
    const body = requestSchema.parse(await request.json());
    const result = await evaluateWithAvailableMode(body.message, loadPolicy(body.policyVersion));
    return NextResponse.json({
      policyVersion: body.policyVersion,
      ...result,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request.", issues: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Evaluation failed." },
      { status: 500 },
    );
  }
}
