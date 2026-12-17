import { useState } from "react";
import { Mars, Venus, Rotate3D } from "lucide-react";
import anatomy from "@/lib/anatomy.json";
const names: Record<string, string> = {
  chest: "Chest",
  obliques: "Obliques",
  abs: "Abs",
  biceps: "Biceps",
  triceps: "Triceps",
  trapezius: "Traps",
  deltoids: "Shoulders",
  adductors: "Adductors",
  quadriceps: "Quads",
  calves: "Calves",
  forearm: "Forearms",
  "upper-back": "Upper back",
  "lower-back": "Lower back",
  gluteal: "Glutes",
  hamstring: "Hamstrings",
};
type Label = [string, number, number, number];
const front: Label[] = [
  ["Shoulders", 151, 100, 72],
  ["Chest", 222, 119, 97],
  ["Biceps", 252, 147, 157],
  ["Abs", 193, 172, 182],
  ["Forearms", 129, 197, 201],
  ["Quads", 229, 269, 290],
  ["Calves", 171, 354, 367],
];
const rear: Label[] = [
  ["Traps", 190, 95, 72],
  ["Upper back", 227, 130, 97],
  ["Triceps", 148, 147, 150],
  ["Lower back", 210, 182, 182],
  ["Glutes", 174, 222, 249],
  ["Hamstrings", 225, 273, 300],
  ["Calves", 171, 354, 367],
];
export function MuscleMap({
  muscle,
  select,
}: {
  muscle: string;
  select: (s: string) => void;
}) {
  const [female, setFemale] = useState(false),
    [back, setBack] = useState(false),
    [hover, setHover] = useState("");
  const body =
    anatomy[
      female ? (back ? "FemaleBack" : "FemaleFront") : back ? "Back" : "Front"
    ];
  const center = female ? (back ? 1128 : 312) : back ? 1086 : 362;
  const scale = female ? 0.293 : 0.337;
  function group(name: string) {
    return {
      onMouseEnter: () => setHover(name),
      onMouseLeave: () => setHover(""),
      onClick: () => select(name),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select(name);
        }
      },
      "aria-label": name,
      "aria-pressed": muscle === name,
      role: "button",
      tabIndex: 0,
      className:
        "part " +
        (muscle === name ? "selected" : hover === name ? "hovered" : ""),
    };
  }
  return (
    <aside className="map panel">
      <div className="row justify-between px-5 pt-5">
        <h2>Muscle map</h2>
        <div className="toggle">
          <button
            aria-label="Male"
            aria-pressed={!female}
            onClick={() => setFemale(false)}
          >
            <Mars size={18} />
            Male
          </button>
          <button
            aria-label="Female"
            aria-pressed={female}
            onClick={() => setFemale(true)}
          >
            <Venus size={18} />
            Female
          </button>
        </div>
      </div>
      <div className="stage">
        <svg viewBox="0 0 400 460" aria-label="Interactive muscle map">
          <defs>
            <linearGradient id="fiber" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#c9cdd1" />
              <stop offset=".6" stopColor="#9ca2aa" />
              <stop offset="1" stopColor="#747c86" />
            </linearGradient>
          </defs>
          <g
            transform={
              "translate(200 " +
              (female ? 18 : -12) +
              ") scale(" +
              scale +
              ") translate(-" +
              center +
              " 0)"
            }
          >
            <path
              d={body.outline}
              fill="#51575e"
              stroke="#a2a6ac"
              strokeWidth="3"
            />
            {body.parts.map((part) => {
              const name = names[part.slug];
              return (
                <g
                  key={part.slug}
                  {...(name ? group(name) : {})}
                  fill={
                    name
                      ? "url(#fiber)"
                      : part.slug === "hair"
                        ? "#61666e"
                        : "#858c94"
                  }
                  stroke="#373c43"
                  strokeWidth={name ? 3.8 : 2.2}
                  strokeLinejoin="round"
                >
                  {name && <title>{name}</title>}
                  {part.paths.map((d, j) => (
                    <path key={j} d={d} />
                  ))}
                </g>
              );
            })}
          </g>
          {/* Give the central seam between paired muscles a small click target. */}
          {(back ? rear : front)
            .filter(([n]) =>
              [
                "Glutes",
                "Chest",
                "Traps",
                "Abs",
                "Lower back",
                "Upper back",
              ].includes(n),
            )
            .map(([n, x, y]) => (
              <rect
                key={n}
                x={195}
                y={y - 12}
                width={10}
                height={24}
                fill="transparent"
                onClick={() => select(n)}
                className="part"
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover("")}
              />
            ))}
          {(back ? rear : front).map(([name, x, y, end]) => {
            const left = x < 200,
              active = muscle === name || hover === name;
            const px = female
                ? 200 + (x - 200) * (name === "Calves" ? 0.6 : 0.86)
                : x,
              py = female
                ? y +
                  ({
                    Shoulders: 12,
                    Chest: 5,
                    Traps: 11,
                    Abs: -3,
                    Quads: -10,
                    Calves: -7,
                  }[name] || 0)
                : y;
            const color = active ? "var(--lime)" : "#858b94";
            return (
              <g
                key={name}
                onClick={() => select(name)}
                onMouseEnter={() => setHover(name)}
                onMouseLeave={() => setHover("")}
                className="part"
                aria-hidden="true"
              >
                <path
                  fill="none"
                  d={`M${px} ${py} L${px + (left ? -24 : 24)} ${end} H${left ? 64 : 336}`}
                  stroke={color}
                  strokeWidth="1.1"
                />
                <circle
                  cx={px}
                  cy={py}
                  r="3.4"
                  fill={active ? "#172007" : "#cad0d6"}
                  stroke={active ? "var(--lime)" : "#50545a"}
                  strokeWidth="1.4"
                />
                <text
                  x={left ? 64 : 336}
                  y={end - 8}
                  textAnchor="middle"
                  fill={active ? "var(--lime)" : "#c4c7cc"}
                  fontSize="13.5"
                  fontWeight={active ? 700 : 500}
                >
                  {name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="row justify-center pb-5 gap-3">
        <div className="toggle flip">
          <button aria-pressed={!back} onClick={() => setBack(false)}>
            Front
          </button>
          <button aria-pressed={back} onClick={() => setBack(true)}>
            Back
          </button>
        </div>
        <button
          className="icon"
          aria-label="Rotate body"
          onClick={() => setBack(!back)}
        >
          <Rotate3D size={20} />
        </button>
      </div>
    </aside>
  );
}
