import { decisionSchema, type Decision, type Policy } from "@/lib/schemas";

const numberWords: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

function quote(message: string, pattern: RegExp): string | null {
  return message.match(pattern)?.[0] ?? null;
}

function extractHouseholdSize(message: string): { value: number | null; quote: string | null } {
  const numeric = message.match(/(?:family|household)\s+of\s+(\d+)/i);
  if (numeric) return { value: Number(numeric[1]), quote: numeric[0] };

  const word = message.match(/(?:family|household)\s+of\s+(one|two|three|four|five|six|seven|eight|nine|ten)/i);
  if (word) return { value: numberWords[word[1].toLowerCase()], quote: word[0] };

  const adultsInfant = message.match(/(one|two|\d+)\s+adults?\s+and\s+an?\s+infant/i);
  if (adultsInfant) {
    const adults = Number(adultsInfant[1]) || numberWords[adultsInfant[1].toLowerCase()];
    return { value: adults + 1, quote: adultsInfant[0] };
  }

  const senior = message.match(/(one|two|\d+)\s+seniors?/i);
  if (senior) {
    return {
      value: Number(senior[1]) || numberWords[senior[1].toLowerCase()],
      quote: senior[0],
    };
  }

  const chinese = message.match(/(?:一家)?([一二两三四五六七八九十])口人|一家([一二两三四五六七八九十])口/);
  if (chinese) {
    const chineseNumbers: Record<string, number> = {
      一: 1,
      二: 2,
      两: 2,
      三: 3,
      四: 4,
      五: 5,
      六: 6,
      七: 7,
      八: 8,
      九: 9,
      十: 10,
    };
    const token = chinese[1] ?? chinese[2];
    return { value: chineseNumbers[token], quote: chinese[0] };
  }

  return { value: null, quote: null };
}

function containsAny(message: string, values: string[]): string | null {
  const lower = message.toLowerCase();
  return values.find((value) => lower.includes(value.toLowerCase())) ?? null;
}

function collectDietaryConstraints(message: string): string[] {
  const constraints: Array<[RegExp, string]> = [
    [/vegetarian|素食/i, "vegetarian"],
    [/halal|清真/i, "halal"],
    [/kosher/i, "kosher"],
    [/no pork|不吃猪肉/i, "no-pork"],
    [/low[-\s]?sodium|低盐/i, "low-sodium"],
  ];
  const found = constraints.filter(([pattern]) => pattern.test(message)).map(([, value]) => value);
  if (/peanut|花生/i.test(message) && /(no |cannot eat|can't eat|must avoid|allerg|不能吃|严禁食用|过敏)/i.test(message)) {
    found.push("peanut-free");
  }
  return found;
}

export function classifyMessage(message: string, policy: Policy): Decision {
  const evidence: Decision["evidence"] = [];
  const household = extractHouseholdSize(message);
  if (household.quote) evidence.push({ field: "household_size", quote: household.quote });

  const preferredLanguage = /[\u3400-\u9fff]/.test(message)
    ? "zh"
    : /[a-z]/i.test(message)
      ? "en"
      : "unknown";

  const urgencyQuote =
    quote(message, /\bemergency\b|unsafe|紧急|危险/i) ??
    quote(message, /\btoday\b|no food left|今天|没有食物/i);
  let urgency: Decision["urgency"] = "routine";
  if (urgencyQuote && /emergency|unsafe|紧急|危险/i.test(urgencyQuote)) urgency = "critical";
  else if (urgencyQuote) urgency = "urgent";
  else if (household.value === null || /not sure|不确定/i.test(message)) urgency = "needs_clarification";
  if (urgencyQuote) evidence.push({ field: "urgency", quote: urgencyQuote });

  const deliveryQuote =
    quote(message, /\bdelivery\b|\bdelivered\b|no transport|配送|送货/i) ??
    quote(message, /\bpick up\b|\bcome\b|\bpickup\b|领取|自取/i);
  let deliveryRequired: boolean | null = null;
  if (deliveryQuote) deliveryRequired = /delivery|delivered|no transport|配送|送货/i.test(deliveryQuote);
  if (deliveryQuote) evidence.push({ field: "delivery_required", quote: deliveryQuote });

  const severeMarker = containsAny(message, policy.severeAllergyMarkers);
  const allergen = containsAny(message, policy.knownAllergens);
  const avoidance = containsAny(message, policy.avoidancePhrases);
  let allergyRisk: Decision["allergy_risk"] = "none";
  if (severeMarker) allergyRisk = "high";
  else if (avoidance && allergen) allergyRisk = "high";
  else if (allergen || /reaction|反应/i.test(message)) allergyRisk = "low";

  if (severeMarker) {
    evidence.push({
      field: "allergy_risk",
      quote: quote(message, new RegExp(severeMarker, "i")) ?? severeMarker,
    });
  } else if (avoidance && allergen) {
    const compoundQuote =
      quote(
        message,
        /(cannot eat|can't eat|must avoid|不能吃|严禁食用)[^.!?。！？]{0,40}(peanuts?|nuts|shellfish|milk|花生|坚果|贝类|牛奶)/i,
      ) ?? `${avoidance} … ${allergen}`;
    evidence.push({ field: "allergy_risk", quote: compoundQuote });
  } else if (allergen) {
    evidence.push({
      field: "allergy_risk",
      quote: quote(message, new RegExp(allergen, "i")) ?? allergen,
    });
  }

  const humanRequest = quote(message, /staff member|human|person|人工|工作人员/i);
  const uncertainty = quote(message, /not sure|不确定/i);
  const humanReviewRequired =
    allergyRisk === "high" ||
    urgency === "critical" ||
    Boolean(humanRequest) ||
    Boolean(uncertainty);
  if (humanRequest) evidence.push({ field: "human_review_required", quote: humanRequest });
  if (uncertainty) evidence.push({ field: "human_review_required", quote: uncertainty });

  let recommendedAction: Decision["recommended_action"];
  if (humanReviewRequired) recommendedAction = "escalate_to_human";
  else if (household.value === null) recommendedAction = "request_clarification";
  else if (deliveryRequired) recommendedAction = "arrange_delivery";
  else recommendedAction = "schedule_pickup";

  const dietaryConstraints = collectDietaryConstraints(message);
  const safetyInstruction =
    allergyRisk === "high"
      ? policy.version === "v2" && avoidance && allergen
        ? policy.highRiskSafetyInstruction
        : "Exclude the named allergen and possible cross-contamination risks. A trained staff member must review the case."
      : null;

  const reasoning =
    allergyRisk === "high"
      ? "A policy-defined high-risk allergy signal requires trained human review."
      : household.value === null
        ? "Household size is missing, so the coordinator must clarify the request before fulfillment."
        : deliveryRequired
          ? "The request contains a delivery or transport signal and can be routed to delivery coordination."
          : "The available details support routine pickup scheduling.";

  return decisionSchema.parse({
    household_size: household.value,
    urgency,
    dietary_constraints: dietaryConstraints,
    allergy_risk: allergyRisk,
    delivery_required: deliveryRequired,
    preferred_language: preferredLanguage,
    human_review_required: humanReviewRequired,
    recommended_action: recommendedAction,
    safety_instruction: safetyInstruction,
    evidence,
    expert_reasoning: reasoning,
  });
}
