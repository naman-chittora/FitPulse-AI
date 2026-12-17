"use client";
import { useState } from "react";
import {
  Bot,
  ChartNoAxesCombined,
  Compass,
  Dumbbell,
  Heart,
  UserRound,
  Plus,
  ClipboardPlus,
  Check,
  Pause,
  Play,
  History,
} from "lucide-react";
import { Data, byId, extra, Routine } from "@/lib/training";
import { useTraining } from "@/lib/cloud";
import { Button, Modal } from "./ui/shared";
import { Explorer, Tags } from "./Explorer";
import { Builder, LogForm, Workouts, Progress, MoveRow } from "./Workouts";
import { Account, Planner, Coach } from "./Assistant";
const pages = ["Explore", "Workouts", "Progress", "Favorites"];
const icons = [Compass, Dumbbell, ChartNoAxesCombined, Heart];
type DialogName =
  | "exercise"
  | "builder"
  | "log"
  | "profile"
  | "planner"
  | "coach"
  | "recent"
  | "add"
  | "";
export default function FitPulse() {
  const { data, save, status, account } = useTraining();
  const [page, setPage] = useState(0),
    [dialog, show] = useState<DialogName>(""),
    [id, select] = useState(44),
    [draft, setDraft] = useState<Routine>(),
    [paused, pause] = useState(false);
  const e = byId(id);
  const close = () => show("");
  function go(n: number) {
    setPage(n);
    close();
    window.scrollTo(0, 0);
  }
  function update(patch: Partial<Data>) {
    save({ ...data, ...patch });
  }
  function open(id: number) {
    select(id);
    pause(false);
    show("exercise");
    update({
      recent: [id, ...data.recent.filter((x) => x !== id)].slice(0, 15),
    });
  }
  function toggle(id: number) {
    update({
      favorites: data.favorites.includes(id)
        ? data.favorites.filter((x) => x !== id)
        : [id, ...data.favorites],
    });
  }
  function create(routine?: Routine) {
    setDraft(routine);
    show("builder");
  }
  function add(id: number) {
    select(id);
    if (data.routines.length) show("add");
    else create({ id: "", name: "", ids: [id] });
  }
  function log(id: number) {
    select(id);
    show("log");
  }
  function store(r: Routine) {
    update({
      routines: r.id
        ? data.routines.map((old) => (old.id === r.id ? r : old))
        : [{ ...r, id: crypto.randomUUID() }, ...data.routines],
    });
    go(1);
  }
  return (
    <>
      <header>
        <div className="wrap top">
          <button
            className="brand"
            onClick={() => go(0)}
            aria-label="FitPulse AI home"
          >
            <svg width="41" height="38" viewBox="0 0 46 38" fill="none">
              <path
                d="M2 21H11L19 5L25 33L32 15L35 21H44"
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            FitPulse<span>AI</span>
          </button>
          <nav>
            {pages.map((p, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={p}
                  aria-current={page === i ? "page" : undefined}
                  onClick={() => go(i)}
                >
                  <Icon size={18} />
                  {p}
                </button>
              );
            })}
          </nav>
          <div className="row gap-3">
            <button className="coach" onClick={() => show("coach")}>
              <Bot size={19} />
              AI Coach
            </button>
            <button
              className="avatar"
              aria-label="Profile and sign in"
              onClick={() => show("profile")}
            >
              {account?.email?.[0].toUpperCase() || <UserRound size={20} />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {status && status !== "Loading" && (
          <div className="status" role="status">
            {status}
          </div>
        )}
        <div className="heading row justify-between">
          <div>
            <h1>
              {
                ["Exercise Explorer", "My Workouts", "Progress", "Favorites"][
                  page
                ]
              }
            </h1>
            <p>
              {
                [
                  "Select a muscle on the body map or search for an exercise.",
                  "Build a routine or generate a plan for your week.",
                  "Track your sets, reps and weight over time.",
                  "Your saved exercises, ready for your next workout.",
                ][page]
              }
            </p>
          </div>
          <div className="row gap-3">
            {page === 1 && (
              <Button variant="outline" onClick={() => show("planner")}>
                <Bot size={19} />
                Generate plan
              </Button>
            )}
            {page === 2 ? (
              <Button onClick={() => log(data.logs[0]?.id || 44)}>
                <Plus size={19} />
                Log exercise
              </Button>
            ) : (
              <Button onClick={() => create()}>
                <Plus size={19} strokeWidth={2.4} />
                Create workout
              </Button>
            )}
          </div>
        </div>
        {(page === 0 || page === 3) && (
          <Explorer
            key={page}
            onlyFav={page === 3}
            favorites={data.favorites}
            toggle={toggle}
            add={add}
            open={open}
            browse={() => go(0)}
          />
        )}
        {page === 1 && (
          <Workouts
            routines={data.routines}
            log={log}
            edit={create}
            open={open}
            remove={(id) =>
              update({ routines: data.routines.filter((r) => r.id !== id) })
            }
            plan={() => show("planner")}
          />
        )}
        {page === 2 && (
          <Progress
            logs={data.logs}
            remove={(uid) =>
              update({ logs: data.logs.filter((l) => l.uid !== uid) })
            }
            log={log}
          />
        )}
        <footer className="row justify-between">
          <button className="row" onClick={() => show("recent")}>
            <History size={17} />
            Recently viewed
          </button>
          <button onClick={() => show("profile")}>
            {account ? "Cloud account" : "Guest · Saved on this device"}
          </button>
        </footer>
      </main>
      {dialog === "exercise" && (
        <Modal title={e.name} close={close}>
          <div className="stack">
            <button
              className="demo"
              aria-label={paused ? "Play demo" : "Pause demo"}
              onClick={() => pause(!paused)}
            >
              <img
                src={"/moves/" + id + (paused ? ".jpg" : ".gif")}
                alt={e.name + " demonstration"}
              />
              <span className="play">
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </span>
            </button>
            <div className="row justify-between">
              <Tags e={e} />
              <button
                className="icon"
                aria-label="Toggle favorite"
                onClick={() => toggle(id)}
              >
                <Heart
                  size={18}
                  fill={data.favorites.includes(id) ? "var(--lime)" : "none"}
                />
              </button>
            </div>
            <p>
              {e.muscle} {extra[id] ? " · Also needed — " + extra[id] : ""}
            </p>
            <h3>How to do it</h3>
            <ol>
              {e.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="note">
              <strong>Common mistakes</strong>
              <p>{e.mistake}</p>
            </div>
            <div className="row">
              <Button variant="outline" onClick={() => log(id)}>
                <ClipboardPlus size={17} />
                Log sets
              </Button>
              <Button className="grow" onClick={() => add(id)}>
                <Plus size={18} />
                Add to workout
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {dialog === "add" && (
        <Modal title="Add to workout" close={close}>
          <div className="stack">
            <h3>{e.name}</h3>
            {data.routines.map((r) => (
              <Button
                key={r.id}
                variant="outline"
                disabled={r.ids.includes(id)}
                onClick={() => store({ ...r, ids: [...r.ids, id] })}
              >
                {r.name}
                {r.ids.includes(id) ? <Check size={18} /> : <Plus size={18} />}
              </Button>
            ))}
            <Button onClick={() => create({ name: "", id: "", ids: [id] })}>
              New workout
            </Button>
          </div>
        </Modal>
      )}
      {dialog === "recent" && (
        <Modal title="Recently viewed" close={close}>
          {data.recent.length ? (
            data.recent.map((i) => <MoveRow key={i} id={i} open={open} />)
          ) : (
            <p>Exercises you open will appear here.</p>
          )}
        </Modal>
      )}
      {dialog === "builder" && (
        <Builder draft={draft} close={close} store={store} />
      )}
      {dialog === "log" && (
        <LogForm
          id={id}
          close={close}
          submit={(l) => {
            update({
              logs: [l, ...data.logs].sort((a, b) =>
                b.date.localeCompare(a.date),
              ),
            });
            go(2);
          }}
        />
      )}
      {dialog === "profile" && (
        <Account
          profile={data.profile}
          email={account?.email}
          close={close}
          submit={(profile) => {
            update({ profile });
            close();
          }}
        />
      )}
      {dialog === "planner" && (
        <Planner
          profile={data.profile}
          close={close}
          submit={(rs) => {
            update({ routines: [...rs, ...data.routines] });
            go(1);
          }}
        />
      )}
      {dialog === "coach" && (
        <Coach
          profile={data.profile}
          close={close}
          plan={() => show("planner")}
          open={open}
        />
      )}
    </>
  );
}
