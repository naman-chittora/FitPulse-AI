import { useState } from "react";
import {
  Plus,
  Check,
  Trash2,
  Pencil,
  Dumbbell,
  Bot,
  ChartNoAxesCombined,
} from "lucide-react";
import {
  byId,
  exercises,
  Routine,
  Log,
  progression,
  matches,
} from "@/lib/training";
import { Button, Select, Modal } from "./ui/shared";
type Open = (id: number) => void;
export function MoveRow({
  id,
  open,
  children,
}: {
  id: number;
  open: Open;
  children?: React.ReactNode;
}) {
  const e = byId(id);
  return (
    <div className="move row">
      <button className="row grow text-left" onClick={() => open(id)}>
        <img src={"/moves/" + id + ".jpg"} alt="" />
        <div>
          <strong>{e.name}</strong>
          <p>
            {e.muscle} · {e.equipment}
          </p>
        </div>
      </button>
      {children}
    </div>
  );
}
export function Builder({
  draft,
  store,
  close,
}: {
  draft?: Routine;
  store: (r: Routine) => void;
  close: () => void;
}) {
  const [r, set] = useState(draft ?? { id: "", name: "", ids: [] });
  const [q, search] = useState("");
  function toggle(id: number) {
    set({
      ...r,
      ids: r.ids.includes(id) ? r.ids.filter((i) => i !== id) : [...r.ids, id],
    });
  }
  const rows = exercises.filter((e) => matches(e, q));
  return (
    <Modal title={r.id ? "Edit workout" : "Create workout"} close={close}>
      <div className="stack">
        <label>
          Workout name
          <input
            maxLength={55}
            placeholder="e.g. Monday push day"
            value={r.name}
            onChange={(e) => set({ ...r, name: e.target.value })}
          />
        </label>
        {!!r.ids.length && (
          <div className="chips">
            {r.ids.map((id) => (
              <button key={id} onClick={() => toggle(id)}>
                {byId(id).name} ×
              </button>
            ))}
          </div>
        )}
        <input
          aria-label="Find exercise"
          placeholder="Find an exercise to add"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <div className="scroll">
          {rows.length ? (
            rows.map((e) => (
              <MoveRow key={e.id} id={e.id} open={toggle}>
                <button
                  aria-label={"Select " + e.name}
                  className="icon"
                  onClick={() => toggle(e.id)}
                >
                  {r.ids.includes(e.id) ? (
                    <Check color="var(--lime)" />
                  ) : (
                    <Plus />
                  )}
                </button>
              </MoveRow>
            ))
          ) : (
            <p>No matching exercises.</p>
          )}
        </div>
        <Button
          disabled={!r.name.trim() || !r.ids.length}
          onClick={() => store({ ...r, name: r.name.trim() })}
        >
          Save workout ({r.ids.length})
        </Button>
      </div>
    </Modal>
  );
}
export function Workouts({
  routines,
  log,
  edit,
  open,
  remove,
  plan,
}: {
  routines: Routine[];
  log: Open;
  edit: (r: Routine) => void;
  open: Open;
  remove: (id: string) => void;
  plan: () => void;
}) {
  if (!routines.length)
    return (
      <div className="empty panel">
        <Dumbbell />
        <h2>Plan your first week</h2>
        <p>Choose a training goal and the equipment you have available.</p>
        <Button onClick={plan}>
          <Bot size={18} />
          Generate plan
        </Button>
      </div>
    );
  return (
    <div className="columns">
      {routines.map((r) => (
        <section className="panel pad" key={r.id}>
          <div className="row">
            <h2 className="grow">{r.name}</h2>
            <button
              aria-label="Edit workout"
              className="icon"
              onClick={() => edit(r)}
            >
              <Pencil size={16} />
            </button>
            <button
              aria-label="Delete workout"
              className="icon"
              onClick={() => {
                if (confirm("Delete this saved workout? Your logs will stay."))
                  remove(r.id);
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
          <p className="mb-4">
            {r.ids.length} {r.ids.length === 1 ? "exercise" : "exercises"}{" "}
            {r.target && " · " + r.target + " per exercise"}
          </p>
          {r.ids.map((id) => (
            <MoveRow key={id} id={id} open={open}>
              <Button size="sm" variant="outline" onClick={() => log(id)}>
                Log sets
              </Button>
            </MoveRow>
          ))}
        </section>
      ))}
    </div>
  );
}
function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function LogForm({
  id,
  close,
  submit,
}: {
  id: number;
  close: () => void;
  submit: (l: Log) => void;
}) {
  const [name, set] = useState(byId(id).name);
  return (
    <Modal title="Log exercise" close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          submit({
            id: exercises.find((x) => x.name === name)!.id,
            uid: crypto.randomUUID(),
            date: String(f.get("date")),
            sets: Number(f.get("sets")),
            reps: Number(f.get("reps")),
            kg: Number(f.get("kg")),
          });
        }}
      >
        <label>
          Exercise
          <Select
            label="Exercise"
            options={exercises.map((e) => e.name).sort()}
            value={name}
            change={set}
          />
        </label>
        <label>
          Date
          <input
            required
            name="date"
            type="date"
            defaultValue={today()}
            max={today()}
            min="1900-01-01"
          />
        </label>
        <div className="grid grid-cols-3 gap-3">
          {["sets", "reps", "kg"].map((k, i) => (
            <label key={k}>
              {["Sets", "Reps / set", "Load (kg)"][i]}
              <input
                type="number"
                required
                name={k}
                min={i === 2 ? 0 : 1}
                max={[100, 1000, 1000][i]}
                step={i === 2 ? 0.01 : 1}
                defaultValue={[3, 10, 0][i]}
              />
            </label>
          ))}
        </div>
        <p>
          Enter 0 kg for bodyweight. Log different loads as separate entries.
        </p>
        <Button>Save log</Button>
      </form>
    </Modal>
  );
}
export function Progress({
  logs,
  log,
  remove,
}: {
  logs: Log[];
  log: Open;
  remove: (id: string) => void;
}) {
  const [pick, set] = useState(""),
    [metric, metricSet] = useState("Load (kg)");
  if (!logs.length)
    return (
      <div className="empty panel">
        <ChartNoAxesCombined />
        <h2>Your first data point</h2>
        <p>Record a set to start your progress chart.</p>
        <Button onClick={() => log(44)}>Log exercise</Button>
      </div>
    );
  const names = [...new Set(logs.map((l) => byId(l.id).name))],
    name = names.includes(pick) ? pick : names[0];
  const entries = logs.filter((l) => byId(l.id).name === name);
  const series = entries
    .slice(0, 10)
    .reverse()
    .map((l) => (metric === "Load (kg)" ? l.kg : l.reps * l.sets));
  const max = Math.max(1, ...series);
  return (
    <div className="columns">
      <section className="panel pad stack">
        <h2>Progress by exercise</h2>
        <Select
          label="Exercise history"
          options={names}
          value={name}
          change={set}
        />
        <Select
          label="Metric"
          options={["Load (kg)", "Total reps"]}
          value={metric}
          change={metricSet}
        />
        <div className="bars">
          {series.map((v, i) => (
            <div key={i} title={entries[series.length - i - 1].date}>
              <span>{v}</span>
              <b style={{ height: Math.max(2, (v / max) * 145) }} />
            </div>
          ))}
        </div>
        <p>
          {entries[series.length - 1].date} – {entries[0].date} · Last{" "}
          {series.length} {series.length === 1 ? "entry" : "entries"}
        </p>
        <div className="note">
          <strong>Next session</strong>
          <p>{progression(entries)}</p>
        </div>
      </section>
      <section className="panel pad">
        <h2 className="mb-4">Workout history</h2>
        {logs.map((l) => (
          <div className="move row" key={l.uid}>
            <button
              className="text-left grow"
              onClick={() => set(byId(l.id).name)}
            >
              <strong>{byId(l.id).name}</strong>
              <p>
                {l.date} · {l.sets} × {l.reps} · {l.kg} kg
              </p>
            </button>
            <button
              className="icon"
              aria-label="Delete entry"
              onClick={() => {
                if (confirm("Delete this log entry?")) remove(l.uid);
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
