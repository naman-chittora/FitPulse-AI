import { makePlan, valid } from "@/lib/training";
import { ask } from "@/lib/gemini";
export async function POST(req: Request) {
  const p = await req.json().catch(() => null);
  if (!p || !valid(p))
    return Response.json({ error: "Invalid plan settings" }, { status: 400 });
  const result = await ask(
    req,
    p,
    "Rank the best exercise IDs for this weekly plan, most suitable first, across every muscle group.",
  ).catch(() => null);
  const ranked = result?.ids.length ? result.ids : [];
  return Response.json({
    plan: makePlan(p, ranked),
    source: ranked.length ? "Gemini + rules" : "Rule-based",
  });
}
