import { query } from "./db";
import { parseSteps, type Step } from "./steps";

// The only place that talks to an AI service. It receives the advice text the
// doctor typed and nothing else: no name, no symptoms, no medicines from the visit.

const model = "gpt-4.1-mini";
const limits = { perUser: 40, everyone: 200 }; // requests in 24 hours, to control the cost

const instructions = `You rewrite a doctor's advice for a deaf patient in Bangladesh who reads only simple Bangla.
Return 1 to 5 short steps, one for each thing to do or avoid, at most 10 simple Bangla words each.
- Write only in Bangla. Translate faithfully. Never add or change advice, medicines, doses or reasons.
- Keep every number, duration, time and medicine name. "After 7 days" is "৭ দিন পর", "within 7 days" is "৭ দিনের মধ্যে".
- Keep a condition and its action in the same step, such as "জ্বর বেশি হলে সাথে সাথে হাসপাতালে আসুন". Keep urgent words such as "immediately".
- icon: one emoji that shows the action. If the step says not to do something, put 🚫 before it, such as 🚫🏊.
If the text is not advice for a patient, return an empty list.`;

const string = { type: "string" };
const answerFormat = {
  type: "json_schema",
  json_schema: {
    name: "steps",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      required: ["steps"],
      properties: {
        steps: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["icon", "text"],
            properties: { icon: string, text: string },
          },
        },
      },
    },
  },
};

/** Counts one AI request. Returns false when today's limit is used up. */
export async function takeAiTurn(userId: string): Promise<boolean> {
  const rows = await query(
    `insert into ai_uses (user_id)
     select $1::text
     where (select count(*) from ai_uses where created_at > now() - interval '1 day') < $2::int
       and (select count(*) from ai_uses where user_id = $1::text and created_at > now() - interval '1 day') < $3::int
     returning user_id`,
    [userId, limits.everyone, limits.perUser],
  );
  return rows.length > 0;
}

/** Turns the doctor's advice into short picture steps. Returns null when the AI cannot help. */
export async function simplifyAdvice(userId: string, advice: string): Promise<Step[] | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key || !(await takeAiTurn(userId))) return null;
  try {
    const response = await fetch(`${process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: instructions }, { role: "user", content: advice }],
        response_format: answerFormat,
        temperature: 0,
        max_completion_tokens: 400,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const answer = await response.json();
    return parseSteps(JSON.parse(answer.choices[0].message.content).steps);
  } catch (error) {
    console.error("AI request failed:", error instanceof Error ? error.message : "unknown error");
    return null;
  }
}
