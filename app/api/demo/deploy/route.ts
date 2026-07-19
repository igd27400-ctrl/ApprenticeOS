import { NextResponse } from "next/server";
import { buildAgentPack } from "@/lib/agent-pack/builder";
import { getDemoState, markPackaged } from "@/lib/demo/state";

export async function POST() {
  const state = getDemoState();
  try {
    const pack = await buildAgentPack(state);
    markPackaged();
    return new NextResponse(new Uint8Array(pack), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="apprenticeos-agent-pack.zip"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Agent Pack generation failed." },
      { status: 409 },
    );
  }
}
