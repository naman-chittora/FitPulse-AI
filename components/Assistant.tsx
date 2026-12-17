import { useState } from "react";
import { Bot, SendHorizontal } from "lucide-react";
import {
  Profile,
  goals,
  gear,
  avoid,
  levels,
  Routine,
  byId,
  makePlan,
  localCoach,
} from "@/lib/training";
import { cloud, preview, request } from "@/lib/cloud";
import { Button, Select, Modal } from "./ui/shared";
type Props = { profile: Profile; close: () => void };
function Preferences({ p, set }: { p: Profile; set: (p: Profile) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {(["goal", "level", "equipment", "injury"] as const).map((k, i) => (
        <label key={k}>
          {["Goal", "Level", "Equipment", "Injury to avoid"][i]}
          <Select
            label={k}
            options={[goals, levels, gear, avoid][i]}
            value={p[k]}
            change={(v) => set({ ...p, [k]: v })}
          />
        </label>
      ))}
      <label className="col-span-2">
        Training days per week
        <Select
          label="Days"
          options={["1", "2", "3", "4", "5", "6"]}
          value={String(p.days)}
          change={(v) => set({ ...p, days: +v })}
        />
      </label>
    </div>
  );
}
export function Account({
  profile,
  email,
  submit,
  close,
}: Props & { email?: string; submit: (p: Profile) => void }) {
  const [p, set] = useState(profile),
    [mode, toggle] = useState(false),
    [message, say] = useState("");
  return (
    <Modal title="Training profile" close={close}>
      <div className="stack">
        {email ? (
          <div className="row justify-between">
            <p>{email}</p>
            <Button
              variant="outline"
              onClick={async () => {
                const result = await cloud?.auth.signOut({ scope: "local" });
                if (!result?.error) location.reload();
                else say(result.error.message);
              }}
            >
              Sign out
            </Button>
          </div>
        ) : cloud ? (
          <form
            className="stack note"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const creds = {
                email: String(fd.get("email")),
                password: String(fd.get("password")),
              };
              say("Connecting…");
              const result = mode
                ? await cloud!.auth.signUp(creds)
                : await cloud!.auth.signInWithPassword(creds);
              if (result.error) say(result.error.message);
              else if (!result.data.session)
                say("Check your email to confirm your account.");
              else location.reload();
            }}
          >
            <p>
              Guest workouts stay in this browser. Your account has separate
              cloud data.
            </p>
            <input
              required
              type="email"
              name="email"
              aria-label="Email"
              placeholder="Email"
            />
            <input
              required
              type="password"
              minLength={8}
              name="password"
              aria-label="Password"
              placeholder="Password (8+ characters)"
            />
            <div className="row">
              <Button>{mode ? "Sign up" : "Sign in"}</Button>
              <button
                type="button"
                onClick={() => {
                  toggle(!mode);
                  say("");
                }}
              >
                {mode ? "Use existing account" : "Create account"}
              </button>
            </div>
          </form>
        ) : (
          <p className="note">
            Guest mode saves your data in this browser. Cloud sign-in is
            available when Supabase is connected.
          </p>
        )}
        {message && <p role="status">{message}</p>}
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            submit(p);
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <label>
              Age
              <input
                type="number"
                min="13"
                max="120"
                value={p.age}
                onChange={(e) => set({ ...p, age: e.target.value })}
              />
            </label>
            <label>
              Weight (kg)
              <input
                type="number"
                min="1"
                max="700"
                step=".1"
                value={p.weight}
                onChange={(e) => set({ ...p, weight: e.target.value })}
              />
            </label>
          </div>
          <Preferences p={p} set={set} />
          <Button>Save profile</Button>
        </form>
      </div>
    </Modal>
  );
}
export function Planner({
  profile,
  submit,
  close,
}: Props & { submit: (rs: Routine[]) => void }) {
  const [p, set] = useState(profile),
    [plan, result] = useState<Omit<Routine, "id">[]>([]),
    [source, label] = useState(""),
    [busy, wait] = useState(false);
  async function generate() {
    wait(true);
    const { age, weight, ...prefs } = p;
    try {
      if (preview) throw Error();
      const out = await request("plan", prefs);
      label(out.source);
      result(out.plan);
    } catch {
      label("Rule-based · on device");
      result(makePlan(p));
    } finally {
      wait(false);
    }
  }
  const incomplete = plan.some((r) => !r.ids.length);
  return (
    <Modal title="Weekly planner" close={close}>
      <div className="stack">
        {!plan.length ? (
          <>
            <Preferences p={p} set={set} />
            <p>
              Includes bodyweight exercises. Injury filters exclude related
              muscle groups, but cannot assess safety. Review your plan with a
              professional if injured.
            </p>
            <p>
              {preview
                ? "This preview uses on-device rules."
                : "If enabled, Gemini ranks eligible exercise IDs using your goal, level and days. Otherwise the planner uses rules."}
            </p>
            <Button disabled={busy} onClick={generate}>
              <Bot size={19} />
              {busy ? "Planning…" : "Generate plan"}
            </Button>
          </>
        ) : (
          <>
            <p>
              {source} · {p.goal} · {p.equipment}
            </p>
            {plan.map((r) => (
              <div key={r.name} className="note">
                <strong>{r.name}</strong>
                <p>
                  {r.ids.map((i) => byId(i).name).join(" · ") ||
                    "No suitable exercises for this day."}
                </p>
                <p>{r.target} per exercise</p>
              </div>
            ))}
            <p>
              {incomplete
                ? "Try fewer days or a different equipment selection."
                : "Unlisted days are rest days. Adjust targets to your ability and stop if you feel pain."}
            </p>
            <div className="row">
              <Button variant="outline" onClick={() => result([])}>
                Edit
              </Button>
              <Button
                className="grow"
                disabled={incomplete}
                onClick={() =>
                  submit(plan.map((r) => ({ ...r, id: crypto.randomUUID() })))
                }
              >
                Save as workouts
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
type Reply = {
  question: string;
  answer: string;
  ids: number[];
  source: string;
};
export function Coach({
  profile,
  open,
  plan,
  close,
}: Props & { open: (id: number) => void; plan: () => void }) {
  const [query, set] = useState(""),
    [messages, post] = useState<Reply[]>([]),
    [busy, wait] = useState(false);
  async function send(question: string) {
    if (!question.trim() || busy) return;
    const { age, weight, ...prefs } = profile;
    set("");
    wait(true);
    let reply;
    try {
      if (preview) throw Error();
      reply = await request("coach", { question, profile: prefs });
    } catch {
      reply = {
        ...localCoach(question, profile),
        source: "Library guide · on device",
      };
    }
    post([{ ...reply, question }, ...messages]);
    wait(false);
  }
  return (
    <Modal title="AI Coach" close={close}>
      <div className="stack">
        <p>
          {preview
            ? "This preview uses the exercise library and rules."
            : "Gemini answers when configured. Otherwise the library guide matches keywords. Each question stands alone."}{" "}
          Avoid sharing private medical details.
        </p>
        <Button variant="outline" onClick={plan}>
          <Bot size={18} />
          Generate a weekly plan
        </Button>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            send(query);
          }}
        >
          <input
            placeholder="Ask about a movement..."
            aria-label="Question"
            maxLength={400}
            value={query}
            onChange={(e) => set(e.target.value)}
          />
          <Button
            size="icon"
            className="shrink-0"
            aria-label="Send"
            disabled={busy || !query.trim()}
          >
            <SendHorizontal size={18} />
          </Button>
        </form>
        {!messages.length && (
          <div className="chips">
            {[
              "Beginner chest exercises",
              "Replace barbell bench press",
              "How to do a push-up",
            ].map((q) => (
              <button key={q} onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        {busy && <p>Checking the library…</p>}
        {messages.map((m, i) => (
          <div className="note stack" key={i}>
            <strong>{m.question}</strong>
            <p>{m.answer}</p>
            <div className="chips">
              {m.ids.map((id) => (
                <button key={id} onClick={() => open(id)}>
                  {byId(id).name}
                </button>
              ))}
            </div>
            <small>{m.source}</small>
          </div>
        ))}
      </div>
    </Modal>
  );
}
