import OpenAI from "openai";
import { z } from "zod";
import { classifyMessage } from "@/lib/engine/classifier";
import { decisionSchema, type Decision, type Policy } from "@/lib/schemas";

export interface ModeEvaluation {
  decision: Decision;
  mode: "deterministic" | "openai";
  modelCandidate?: Decision;
  warning?: string;
}

function schemaWithoutMeta() {
  const generated = z.toJSONSchema(decisionSchema, { target: "draft-7" }) as Record<string, unknown>;
  delete generated.$schema;
  return generated;
}

export async function evaluateWithAvailableMode(message: string, policy: Policy): Promise<ModeEvaluation> {
  const authoritative = classifyMessage(message, policy);
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL;
  if (!apiKey || !model) return { decision: authoritative, mode: "deterministic" };

  try {
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model,
      instructions: [
        "Extract a food-aid coordination decision from the request.",
        "Do not diagnose. High-risk or uncertain safety cases must be routed to a human.",
        `Policy: ${JSON.stringify(policy)}`,
        "Return only the requested structured output.",
      ].join("\n"),
      input: message,
      text: {
        format: {
          type: "json_schema",
          name: "food_aid_decision",
          strict: true,
          schema: schemaWithoutMeta(),
        },
      },
    });
    const candidate = decisionSchema.parse(JSON.parse(response.output_text));

    // Local policy remains authoritative for deployable behavior. The model enriches
    // explanatory fields, while safety and routing fields are revalidated locally.
    return {
      mode: "openai",
      modelCandidate: candidate,
      decision: decisionSchema.parse({
        ...candidate,
        household_size: authoritative.household_size,
        urgency: authoritative.urgency,
        dietary_constraints: authoritative.dietary_constraints,
        allergy_risk: authoritative.allergy_risk,
        delivery_required: authoritative.delivery_required,
        preferred_language: authoritative.preferred_language,
        human_review_required: authoritative.human_review_required,
        recommended_action: authoritative.recommended_action,
        safety_instruction: authoritative.safety_instruction,
        evidence: authoritative.evidence,
      }),
    };
  } catch (error) {
    return {
      decision: authoritative,
      mode: "deterministic",
      warning: `OpenAI mode failed; deterministic policy evaluation was used. ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    };
  }
}
