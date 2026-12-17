import { localCoach, valid } from "@/lib/training";
import { ask } from "@/lib/gemini";
export async function POST(req: Request) {
  const input = await req.json().catch(() => null);
  if (
    !input?.profile ||
    !valid(input.profile) ||
    typeof input.question !== "string" ||
    !input.question.trim() ||
    input.question.length > 400
  )
    return Response.json({ error: "Invalid message" }, { status: 400 });
  const fallback = localCoach(input.question, input.profile);
  if (!fallback.sensitive) {
    const result = await ask(
      req,
      input.profile,
      "Answer in up to four sentences. Recommend up to three relevant IDs. Question: " +
        input.question,
    ).catch(() => null);
    if (result?.answer) return Response.json({ ...result, source: "Gemini" });
  }
  return Response.json({ ...fallback, source: "Library guide" });
}
