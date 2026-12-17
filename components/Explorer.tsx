import { useRef, useState, useEffect } from "react";
import {
  Search,
  SlidersHorizontal,
  Heart,
  Dumbbell,
  LayoutGrid,
  List,
  Play,
  Plus,
  X,
  ChartNoAxesColumn,
  PersonStanding,
  MapPin,
} from "lucide-react";
import { MuscleMap } from "./MuscleMap";
import { Button, Modal, Select } from "./ui/shared";
import {
  exercises,
  levels,
  equipment,
  muscles,
  matches,
  isHome,
  Exercise,
} from "@/lib/training";
export function Tags({ e }: { e: Exercise }) {
  const tier = levels.indexOf(e.level) + 1;
  return (
    <div className="tags">
      <span>
        {e.equipment === "Bodyweight" ? <PersonStanding /> : <Dumbbell />}
        {e.equipment}
      </span>
      <i />
      <span>
        <b className={"tier t" + tier}>
          {[1, 2, 3].map((i) => (
            <em
              key={i}
              style={{ height: i * 3 + 3, opacity: i <= tier ? 1 : 0.25 }}
            />
          ))}
        </b>
        {e.level}
      </span>
    </div>
  );
}
type Props = {
  favorites: number[];
  onlyFav: boolean;
  toggle: (id: number) => void;
  open: (id: number) => void;
  add: (id: number) => void;
  browse: () => void;
};
export function Explorer({
  favorites,
  onlyFav,
  toggle,
  open,
  add,
  browse,
}: Props) {
  const [muscle, setMuscle] = useState(onlyFav ? "" : "Chest"),
    [query, setQuery] = useState(""),
    [gear, setGear] = useState("Equipment"),
    [level, setLevel] = useState("Difficulty"),
    [place, setPlace] = useState("Anywhere"),
    [filters, setFilters] = useState(false),
    [list, setList] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !document.querySelector("[role=dialog]") &&
        document.activeElement !== input.current
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const filtered = exercises.filter(
    (e) =>
      (!onlyFav || favorites.includes(e.id)) &&
      (!muscle || e.muscle === muscle) &&
      (gear === "Equipment" || gear === e.equipment) &&
      (level === "Difficulty" || e.level === level) &&
      (place === "Anywhere" ||
        (place === "Home"
          ? isHome(e)
          : !["Bodyweight", "Bands"].includes(e.equipment))) &&
      matches(e, query),
  );
  const reset = () => {
    setMuscle("");
    setQuery("");
    setLevel("Difficulty");
    setGear("Equipment");
    setPlace("Anywhere");
  };
  return (
    <div className={onlyFav ? "" : "explorer"}>
      {!onlyFav && (
        <MuscleMap
          muscle={muscle}
          select={(s) => {
            setMuscle(s === muscle ? "" : s);
            setQuery("");
          }}
        />
      )}
      <section className="min-w-0">
        <div className="tools">
          <div className="search">
            <Search size={19} />
            <input
              aria-label="Search exercises"
              ref={input}
              placeholder="Search exercises..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setMuscle("");
              }}
            />
            {query ? (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={17} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <Select
            label="Equipment"
            icon={<Dumbbell size={17} />}
            options={["Equipment", ...equipment]}
            value={gear}
            change={setGear}
          />
          <Select
            label="Difficulty"
            icon={<ChartNoAxesColumn size={17} />}
            options={["Difficulty", ...levels]}
            value={level}
            change={setLevel}
          />
          <button
            aria-label="All filters"
            className={"icon filters " + (place !== "Anywhere" ? "active" : "")}
            onClick={() => setFilters(true)}
          >
            <SlidersHorizontal size={19} />
          </button>
        </div>
        <div className="row results">
          <h2>
            {muscle
              ? muscle + " exercises"
              : query
                ? "Search results"
                : onlyFav
                  ? "Saved exercises"
                  : "All exercises"}
          </h2>
          <span className="count">{filtered.length}</span>
          {muscle && (
            <button
              className="clear"
              aria-label="Clear muscle"
              onClick={() => setMuscle("")}
            >
              <X size={15} />
            </button>
          )}
          <div className="ml-auto views row">
            <button
              aria-label="Grid"
              aria-pressed={!list}
              onClick={() => setList(false)}
            >
              <LayoutGrid size={18} />
            </button>
            <button
              aria-label="List"
              aria-pressed={list}
              onClick={() => setList(true)}
            >
              <List size={20} />
            </button>
          </div>
        </div>
        {place !== "Anywhere" && (
          <button
            className="row mb-4 text-lime"
            onClick={() => setPlace("Anywhere")}
          >
            {place}
            <X size={15} />
          </button>
        )}
        <div className={list ? "listing" : "cards" + (onlyFav ? " wide" : "")}>
          {filtered.map((e) => (
            <article className="card" key={e.id}>
              <button
                className="cardmain"
                onClick={() => open(e.id)}
                aria-label={"View " + e.name}
              >
                <div className="cover">
                  <img src={"/moves/" + e.id + ".jpg"} alt="" />
                  <span className="play">
                    <Play fill="white" size={13} />
                  </span>
                </div>
                <div className="caption">
                  <h3>{e.name}</h3>
                  <Tags e={e} />
                </div>
              </button>
              <button
                className="heart"
                aria-pressed={favorites.includes(e.id)}
                aria-label={"Favorite " + e.name}
                onClick={() => toggle(e.id)}
              >
                <Heart
                  size={17}
                  fill={favorites.includes(e.id) ? "currentColor" : "none"}
                />
              </button>
              <button
                className="quick"
                aria-label={"Add " + e.name + " to workout"}
                onClick={() => add(e.id)}
              >
                <Plus size={19} />
              </button>
            </article>
          ))}
        </div>
        {!filtered.length && (
          <div className="empty panel">
            <h2>
              {onlyFav && !favorites.length
                ? "Save your first exercise"
                : "No matching exercises"}
            </h2>
            <p>
              {onlyFav && !favorites.length
                ? "Tap the heart on a movement to keep it here."
                : "Try fewer filters or search for “chest with dumbbells”."}
            </p>
            <Button onClick={onlyFav && !favorites.length ? browse : reset}>
              {onlyFav && !favorites.length
                ? "Explore exercises"
                : "Clear filters"}
            </Button>
          </div>
        )}
      </section>
      {filters && (
        <Modal title="Filter exercises" close={() => setFilters(false)}>
          <div className="stack">
            <label>
              Muscle
              <Select
                label="Muscle"
                options={["All muscles", ...muscles]}
                value={muscle || "All muscles"}
                change={(s) => {
                  setMuscle(s === "All muscles" ? "" : s);
                  setQuery("");
                }}
              />
            </label>
            <label>
              Equipment
              <Select
                label="Equipment filter"
                options={["Equipment", ...equipment]}
                value={gear}
                change={setGear}
              />
            </label>
            <label>
              Difficulty
              <Select
                label="Difficulty filter"
                options={["Difficulty", ...levels]}
                value={level}
                change={setLevel}
              />
            </label>
            <label>
              Location
              <Select
                icon={<MapPin size={18} />}
                label="Location"
                options={["Anywhere", "Home", "Gym"]}
                value={place}
                change={setPlace}
              />
            </label>
            <p>
              Home includes bands, dumbbells and bodyweight. Gym filters for
              weights, bars and machines.
            </p>
            <div className="row">
              <Button variant="outline" onClick={reset}>
                Reset
              </Button>
              <Button className="grow" onClick={() => setFilters(false)}>
                Show {filtered.length}{" "}
                {filtered.length === 1 ? "exercise" : "exercises"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
