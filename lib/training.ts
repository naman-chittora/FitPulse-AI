import library from "./exercises.json";
export const exercises = library;
export type Exercise = (typeof library)[number];
export const byId = (id: number) => exercises.find((e) => e.id === id)!;
export const muscles = [...new Set(library.map((e) => e.muscle))].sort();
export const equipment = [...new Set(library.map((e) => e.equipment))].sort();
export const levels = ["Beginner", "Intermediate", "Advanced"];
export const goals = ["Build muscle", "Build strength", "General fitness"];
export const gear = ["Full gym", "Dumbbells", "Bodyweight", "Bands"];
export const avoid = ["None", "Knee", "Shoulder", "Lower back", "Wrist"];
export type Profile = {
  age: string;
  weight: string;
  goal: string;
  level: string;
  equipment: string;
  injury: string;
  days: number;
};
export const initial: Profile = {
  age: "",
  weight: "",
  goal: goals[0],
  level: levels[0],
  equipment: gear[0],
  injury: "None",
  days: 3,
};
export type Routine = {
  id: string;
  name: string;
  ids: number[];
  target?: string;
};
export type Log = {
  uid: string;
  id: number;
  sets: number;
  reps: number;
  kg: number;
  date: string;
};
export type Data = {
  profile: Profile;
  favorites: number[];
  routines: Routine[];
  logs: Log[];
  recent: number[];
};
export const empty: Data = {
  profile: initial,
  favorites: [],
  routines: [],
  logs: [],
  recent: [],
};
export const isHome = (e: Exercise) =>
  ["Dumbbells", "Bodyweight", "Bands"].includes(e.equipment);
export const extra: Record<number, string> = {
  223: "Flat bench",
  346: "Incline bench",
  228: "Flat bench",
  245: "Bench",
  449: "Bench",
  349: "Stable raised surface",
  642: "Seat",
  204: "Low step",
  627: "Chair and anchor",
  31: "Secure anchor",
  185: "Secure anchor",
  44: "Bench and rack",
  53: "Incline bench and rack",
  64: "Squat rack",
};
// Small, inspectable query parser. Every meaningful word must match.
export function matches(e: Exercise, q: string) {
  const words = q
    .toLowerCase()
    .replace(/(no equipment|without equipment|body weight)/g, "bodyweight")
    .replace(/upper body/g, "upperbody")
    .replace(/lower body/g, "lowerbody")
    .split(/[^a-z0-9]+/)
    .filter(
      (w) =>
        w &&
        ![
          "show",
          "me",
          "a",
          "an",
          "the",
          "some",
          "with",
          "using",
          "for",
          "of",
          "and",
          "in",
          "at",
          "on",
          "to",
          "only",
          "exercise",
          "exercises",
          "workout",
          "workouts",
          "my",
          "please",
          "do",
          "can",
          "i",
          "how",
          "train",
          "build",
          "moves",
          "give",
          "find",
        ].includes(w),
    );
  const lower = [
    "Glutes",
    "Hamstrings",
    "Quads",
    "Calves",
    "Adductors",
  ].includes(e.muscle);
  const tags = [
    e.muscle,
    e.name,
    e.level,
    e.equipment,
    "gym",
    isHome(e) ? "home" : "",
    lower ? "leg lowerbody" : "upperbody",
    ["Abs", "Obliques"].includes(e.muscle) ? "core" : "",
    ["Biceps", "Forearms", "Triceps"].includes(e.muscle) ? "arms" : "",
    e.muscle === "Chest" ? "pecs" : "",
    e.muscle === "Upper back" ? "lats" : "",
    e.level === "Beginner" ? "easy" : "",
    e.name.includes("Push-Up") ? "pushup" : "",
  ]
    .join(" ")
    .toLowerCase();
  return words.every((w) => tags.includes(w.replace(/s$/, "")));
}
export function valid(p: Profile) {
  return (
    goals.includes(p.goal) &&
    levels.includes(p.level) &&
    gear.includes(p.equipment) &&
    avoid.includes(p.injury) &&
    Number.isInteger(p.days) &&
    p.days >= 1 &&
    p.days <= 6
  );
}
const exclusions: Record<string, string[]> = {
  Knee: ["Quads", "Calves", "Hamstrings", "Adductors", "Glutes"],
  Shoulder: [
    "Chest",
    "Shoulders",
    "Upper back",
    "Traps",
    "Biceps",
    "Triceps",
    "Lower back",
  ],
  "Lower back": [
    "Quads",
    "Glutes",
    "Hamstrings",
    "Lower back",
    "Upper back",
    "Abs",
    "Obliques",
    "Adductors",
    "Traps",
  ],
  Wrist: [
    "Forearms",
    "Chest",
    "Shoulders",
    "Upper back",
    "Biceps",
    "Triceps",
    "Traps",
  ],
};
// A preference filter, not a medical evaluation. Leave out extra bench/rack requirements in limited setups.
export function eligible(p: Profile) {
  return exercises.filter(
    (e) =>
      levels.indexOf(e.level) <= levels.indexOf(p.level) &&
      (p.equipment === "Full gym" ||
        (!extra[e.id] && [p.equipment, "Bodyweight"].includes(e.equipment))) &&
      !exclusions[p.injury]?.includes(e.muscle) &&
      !(p.injury === "Wrist" && e.equipment !== "Bodyweight") &&
      !(
        p.injury !== "None" &&
        [303, 811, 550, 96, 204, 349, 575, 569, 567].includes(e.id)
      ),
  );
}
export function makePlan(p: Profile, order: number[] = []) {
  const pool = eligible(p);
  const rank = (e: Exercise) =>
    order.includes(e.id)
      ? order.indexOf(e.id)
      : 100 + (e.equipment === p.equipment ? 0 : 10);
  pool.sort((a, b) => rank(a) - rank(b));
  const groups = [
    ["Chest", "Shoulders", "Triceps"],
    ["Upper back", "Biceps", "Traps", "Forearms", "Lower back"],
    ["Quads", "Hamstrings", "Glutes", "Calves", "Adductors"],
    ["Abs", "Obliques"],
  ];
  const target =
    p.goal === "Build strength"
      ? "3 × 6"
      : p.goal === "General fitness"
        ? "2 × 12"
        : "3 × 10";
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return Array.from({ length: p.days }, (_, i) => {
    const focus =
      p.days <= 3
        ? [0, 1, 2, 3]
        : p.days === 4
          ? i % 2
            ? [2, 3]
            : [0, 1]
          : [
              [0, 3],
              [1, 3],
              [2, 3],
            ][i % 3];
    const ids: number[] = [];
    const used = new Set<string>();
    const count = p.level === "Beginner" ? 4 : 5;
    for (let round = 0; round < 4; round++)
      for (const group of focus) {
        const choices = pool.filter(
          (e) => groups[group].includes(e.muscle) && !used.has(e.muscle),
        );
        if (choices.length && ids.length < count) {
          const move =
            choices[(p.days <= 3 ? i : Math.floor(i / 2)) % choices.length];
          ids.push(move.id);
          used.add(move.muscle);
        }
      }
    const title =
      p.days <= 3
        ? "Mixed"
        : p.days === 4
          ? ["Upper", "Lower + core"][i % 2]
          : ["Push + core", "Pull + core", "Legs + core"][i % 3];
    return {
      name: weekdays[Math.floor((i * 7) / p.days)] + " · " + title,
      ids,
      target,
    };
  });
}
export function progression(logs: Log[]) {
  const [last, prev] = logs;
  if (!last) return "Log a workout to start tracking.";
  if (
    !prev ||
    prev.kg !== last.kg ||
    prev.reps > last.reps ||
    prev.sets > last.sets ||
    prev.date === last.date
  )
    return "Repeat this effort on another day with controlled form before progressing.";
  if (last.reps >= 12 && prev.reps >= 12 && last.kg > 0)
    return "If both sessions felt easy and pain-free, try the smallest available weight increase and reset to 8–10 reps.";
  return (
    "If both sessions felt easy and pain-free, try " +
    (last.reps + 1) +
    " reps per set at the same load."
  );
}
export function localCoach(question: string, p: Profile) {
  if (
    /pain|hurt|injur|ache|sore|knee|swelling|medical|surgery|pregnan|dizz|symptom/i.test(
      question,
    )
  )
    return {
      answer:
        "Stop the painful movement. I can’t assess an injury or choose a safe substitute here. Ask a clinician or physiotherapist before resuming. Seek urgent help for a severely swollen knee or if you can’t bear weight. In the planner, use the injury filter to exclude related muscle groups.",
      ids: [] as number[],
      sensitive: true,
    };
  const swap = /replace|alternative|instead|swap/i.test(question);
  const query = question.replace(
    /\b(replace|alternative|instead|swap|what|is|good|best|suggest|another|please)\b/gi,
    " ",
  );
  const found = exercises.filter((e) => matches(e, query));
  const choices = eligible(p);
  const picks =
    swap && found.length
      ? choices.filter(
          (e) => e.muscle === found[0].muscle && !found.includes(e),
        )
      : found.filter((e) => choices.includes(e));
  if (swap && found.length && !picks.length && found[0].muscle === "Quads")
    picks.push(
      ...choices.filter((e) => ["Glutes", "Hamstrings"].includes(e.muscle)),
    );
  const ids = picks.slice(0, 3).map((e) => e.id);
  const answer = !ids.length
    ? "I couldn’t find a match within your profile filters. Try a muscle and equipment, like “chest with dumbbells”, or adjust your profile."
    : swap
      ? "Here are other options for " +
        picks[0].muscle.toLowerCase() +
        ". Check the equipment and form cues first."
      : picks.length === 1
        ? picks[0].steps.join(" ")
        : "These match your profile. Open an exercise for its demo and form cues.";
  return { answer, ids, sensitive: false };
}
