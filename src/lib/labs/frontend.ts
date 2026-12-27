export const frontendIds = ["effect-loops", "effect-cleanup", "list-keys", "state-mutation", "optimistic-rollback", "debounce", "state-sources", "hydration-mismatch"] as const;
export type FrontendId = typeof frontendIds[number];
type Scenario = { label: string; input: number; expected: number };
type Lesson = { number: string; title: string; description: string; metric: string; broken: string; fixed: string; code: [string, string]; concepts: string; scenarios: Scenario[] };
export const frontendLabs: Record<FrontendId, Lesson> = {
  "hydration-mismatch": {
    number: "66", title: "The page changed while it woke up", description: "The server HTML and the browser's first render disagree. Use the same initial snapshot, then read browser-only values after hydration.", metric: "Initial render mismatches", broken: "Read changing or browser-only values during render", fixed: "Hydrate from a stable server snapshot",
    code: ["function Greeting() {\n  const name = typeof window === 'undefined'\n    ? 'Guest' : localStorage.getItem('name') ?? 'Guest';\n  return <p>{name}</p>;\n  // The first browser render can differ from server HTML.\n}", "function Greeting({ initialName }) {\n  const [name, setName] = useState(initialName);\n  useEffect(() => {\n    setName(localStorage.getItem('name') ?? initialName);\n  }, [initialName]);\n  return <p>{name}</p>;\n}\n// Server and first client render share initialName."],
    concepts: "C1: hydration attaches React to server-rendered HTML. C2: the first client render must match that server snapshot. C3: browser-only storage, time, locale, or random values read during render can cause mismatches. C4: render a stable initial value and update browser-only data after hydration; do not silence a real mismatch without understanding it.",
    scenarios: ["Stable server prop", "Browser-only saved name", "Client locale formats a date", "Random ID generated in render"].map((label, input) => ({ label, input, expected: 0 })),
  },
  "effect-loops": {
    number: "36", title: "The effect that triggered itself", description: "An effect depends on a fresh options object and writes a new state object every time. Depend on the primitive value actually used by the effect.", metric: "Effect runs in observation window", broken: "Depend on a new object every render", fixed: "Depend on the stable primitive",
    code: ["const options = { roomId };\nuseEffect(() => {\n  setConnection({ roomId: options.roomId });\n}, [options]);", "useEffect(() => {\n  setConnection({ roomId });\n}, [roomId]);\n// Include actual reactive dependencies.\n// Derive values during render when no effect is needed."],
    concepts: "C1: a fresh object has a different identity each render. C2: the effect writes state and causes another render. C3: changing dependency identity reruns the effect, forming a loop. C4: depend on the actual primitive input or derive state without an effect; do not remove needed dependencies blindly.",
    scenarios: [2, 4, 6, 10].map(input => ({ label: `Observe ${input} committed renders; room stays the same`, input, expected: 1 })),
  },
  "effect-cleanup": {
    number: "37", title: "The timer followed you to another screen", description: "Navigating away leaves polling intervals active. Clear each interval when its effect is cleaned up.", metric: "Active intervals after leaving", broken: "Start polling without cleanup", fixed: "Clear the interval on cleanup",
    code: ["useEffect(() => {\n  setInterval(poll, 1000);\n}, []);", "useEffect(() => {\n  const timer = setInterval(poll, 1000);\n  return () => clearInterval(timer);\n}, []);\n// Abort or ignore already-started requests separately."],
    concepts: "C1: effects can create resources outside React. C2: navigation or reruns do not clean up an interval unless cleanup is supplied. C3: return a cleanup function using the interval handle. C4: repeated setup/cleanup must be safe and clearing an interval does not cancel an already-started network request.",
    scenarios: [1, 2, 3, 5].map(input => ({ label: `${input} visits, then leave the screen`, input, expected: 0 })),
  },
  "list-keys": {
    number: "38", title: "The draft moved to the wrong row", description: "A row stores an unsaved draft locally. Reorder or insert items without attaching that draft to a different item.", metric: "Correct draft-to-item mapping", broken: "Use the array index as the key", fixed: "Use the stable item ID",
    code: ["items.map((item, index) =>\n  <Row key={index} item={item} />\n);", "items.map(item => <Row key={item.id} item={item} />);\n// Keys identify sibling instances across renders.\n// IDs must be stable and unique; do not generate on render."],
    concepts: "C1: keys identify component instances across renders. C2: index keys bind local state to positions rather than entities. C3: reorder or insertion can move a draft to a different item. C4: use stable unique item IDs, not random keys recreated on render.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Keep the original order", "Reverse the rows", "Insert a row at the start", "Remove the first row"][input], input, expected: 1 })),
  },
  "state-mutation": {
    number: "39", title: "The data changed, the screen did not", description: "A task is pushed into the existing state array, then that same reference is passed to the setter. Create a new array so React can observe the change.", metric: "Tasks displayed", broken: "Mutate and reuse the state array", fixed: "Create a new state array",
    code: ["tasks.push(newTask);\nsetTasks(tasks); // same reference", "setTasks(current => [...current, newTask]);\n// Copy every changed nesting level for nested updates.\n// Avoid mutating the previous state snapshot."],
    concepts: "C1: the existing state array is mutated in place. C2: the setter receives the same reference and React may bail out. C3: create a new array/object reference for the update. C4: functional updates use current state and nested changes require copying each changed level.",
    scenarios: [1, 2, 3, 5].map(input => ({ label: `Add ${input} tasks; no unrelated rerenders`, input, expected: input + 1 })),
  },
  "optimistic-rollback": {
    number: "40", title: "The like the server rejected", description: "An optimistic counter increments immediately, but failed requests must restore the confirmed count. This exercise processes operations sequentially.", metric: "Like count after responses", broken: "Keep optimistic state after rejection", fixed: "Restore the snapshot on rejection",
    code: ["setLikes(current => current + 1);\nawait saveLike(); // rejection leaves the optimistic value", "const previous = likes;\nsetLikes(previous + 1);\ntry { await saveLike(); }\ncatch { setLikes(previous); }\n// Serialize these operations in this example. Overlapping\n// mutations need operation-aware reconciliation."],
    concepts: "C1: optimistic updates precede server confirmation. C2: failed mutations can leave UI inconsistent with the server. C3: restore a snapshot or reconcile from confirmed state on rejection. C4: overlapping operations need operation-aware rollback; this example serializes mutations.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["One accepted like", "One rejected like", "Accepted then rejected", "Two rejected likes"][input], input, expected: [11, 10, 11, 10][input] })),
  },
  debounce: {
    number: "41", title: "Every keystroke survived the debounce", description: "Each keystroke creates a timer without cancelling the previous one. Keep one pending timer and search with the latest query after 300 ms of quiet.", metric: "Search requests sent", broken: "Keep every scheduled timer", fixed: "Cancel the previous timer",
    code: ["useEffect(() => {\n  setTimeout(() => search(query), 300);\n}, [query]);", "useEffect(() => {\n  const timer = setTimeout(() => search(query), 300);\n  return () => clearTimeout(timer);\n}, [query]);\n// Include search if it is a reactive function.\n// Already-started requests need separate race handling."],
    concepts: "C1: typing schedules multiple callbacks. C2: without cancellation every callback still fires. C3: cancel the previous pending timer and use the latest query after the quiet period. C4: preserve searches after pauses and clean up on unmount; debouncing alone does not prevent stale network responses.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["One query", "Three rapid edits", "Pause between two edits", "Pause then rapid edits"][input], input, expected: [1, 1, 2, 2][input] })),
  },
  "state-sources": {
    number: "42", title: "The URL and the filter disagreed", description: "The filter, URL, and loaded rows each keep a separate status. Use the URL as the committed filter and derive the control and data query from it.", metric: "Consistent filter, URL, and rows", broken: "Maintain independent filter copies", fixed: "Derive the committed filter from the URL",
    code: ["const [status, setStatus] = useState('all');\n// URL changes independently; rows use another filter.\n<select value={status} onChange={updateOnlyLocalState} />", "const status = validatedStatusFromUrl(searchParams);\n// Control value and data query use this same status.\n// Selecting a filter updates the URL via the router.\n// A separate draft is fine when committing it is explicit."],
    concepts: "C1: duplicate state can represent conflicting versions of the same filter. C2: selection, back navigation, refresh, or direct links expose divergence. C3: choose one committed source of truth and derive dependent values. C4: validate URL values and distinguish an explicit draft from committed filter state.",
    scenarios: [0, 1, 2, 3].map(input => ({ label: ["Select shipped", "Back navigation to paid", "Refresh a shipped URL", "Open an archived direct link"][input], input, expected: 1 })),
  },
};
export const frontendLinks = [
  { id: "race-search", href: "/lab", title: "01 · Search race" },
  { id: "stale-closures", href: "/lab/stale-closures", title: "02 · Stale closures" },
  { id: "duplicate-requests", href: "/lab/duplicate-requests", title: "03 · Duplicate requests" },
  ...frontendIds.map(id => ({ id, href: `/lab/frontend/${id}`, title: `${frontendLabs[id].number} · ${frontendLabs[id].title}` })),
];
export type FrontendObservation = { value: number; correct: boolean; trace: string[]; preview: string[] };
export function simulateFrontend(id: FrontendId, repaired: boolean, input: number): FrontendObservation {
  if (!Number.isInteger(input) || !frontendLabs[id].scenarios.some(scenario => scenario.input === input)) throw new Error("Unknown scenario");
  let value = 0;
  let correct = true;
  const trace: string[] = [];
  const preview: string[] = [];
  switch (id) {
    case "hydration-mismatch": {
      const server = ["Hello, Guest", "Hello, Guest", "Date: 01/02/2026", "Item id: stable-1"][input];
      const browserFirst = repaired ? server : [server, "Hello, Asha", "Date: 02/01/2026", "Item id: random-7"][input];
      value = Number(server !== browserFirst);
      correct = value === 0;
      trace.push(`Server HTML: ${server}.`, `First browser render: ${browserFirst}.`, repaired ? "Browser-only values update in an effect after hydration." : value ? "Initial markup differs; hydration reports a mismatch." : "Initial markup agrees.", "The model compares text snapshots; it does not invoke React hydration.");
      preview.push(`Server: ${server}`, `First browser render: ${browserFirst}`, `After hydration: ${repaired && input === 1 ? "Hello, Asha" : browserFirst}`); break;
    }
    case "effect-loops": {
      let previousDependency: unknown;
      let connection: object | undefined;
      for (let render = 1; render <= input; render++) {
        const dependency = repaired ? "room-1" : { roomId: "room-1" };
        const changed = !Object.is(previousDependency, dependency);
        trace.push(`Render ${render}: dependency ${changed ? "changed" : "unchanged"}.`);
        if (!changed) break;
        connection = { roomId: "room-1" }; value++; previousDependency = dependency;
        trace.push(`Effect ${value}: set a fresh connection object; schedule next render.`);
      }
      correct = value === 1 && connection !== undefined;
      if (!repaired) trace.push("Loop still active; observation stops at the render limit. No real infinite loop is executed.");
      preview.push(`Connected room: room-1`, `Effect runs: ${value}`); break;
    }
    case "effect-cleanup": {
      const active = new Set<number>();
      for (let visit = 1; visit <= input; visit++) { active.add(visit); trace.push(`Visit ${visit}: start interval ${visit}.`); if (repaired) active.delete(visit); trace.push(`Leave ${visit}: ${repaired ? "clear that interval" : "interval remains scheduled"}.`); }
      value = active.size; correct = value === 0;
      preview.push(`Screen: unmounted`, `Pending poll intervals: ${value}`); break;
    }
    case "list-keys": {
      const original = ["A", "B", "C"];
      const orders = [original, ["C", "B", "A"], ["D", ...original], ["B", "C"]];
      const drafts = new Map<string, string>();
      original.forEach((item, i) => drafts.set(repaired ? item : String(i), item === "C" ? "edited C" : `draft ${item}`));
      trace.push("Edit row C; its local draft becomes 'edited C'.");
      const next = orders[input];
      const rows = next.map((item, i) => ({ item, draft: drafts.get(repaired ? item : String(i)) ?? `draft ${item}` }));
      rows.forEach(row => preview.push(`${row.item}: ${row.draft}`));
      trace.push(`Next order: ${next.join(", ")}.`, repaired ? "Reconcile row instances by stable item ID." : "Reuse row instances by position.");
      correct = rows.every(row => row.draft === (row.item === "C" ? "edited C" : `draft ${row.item}`)); value = Number(correct); break;
    }
    case "state-mutation": {
      let state = ["Initial task"];
      let displayed = [...state];
      for (let i = 1; i <= input; i++) {
        const previous = state;
        if (repaired) state = [...state, `Task ${i}`]; else state.push(`Task ${i}`);
        const changed = !Object.is(previous, state);
        if (changed) displayed = [...state];
        trace.push(`Add Task ${i}: ${changed ? "new reference; render scheduled" : "same reference; modeled setter bailout"}.`);
      }
      value = displayed.length; correct = value === state.length;
      preview.push(`Underlying state: ${state.length} tasks`, `Rendered list: ${displayed.join(", ")}`); break;
    }
    case "optimistic-rollback": {
      const outcomes = [[true], [false], [true, false], [false, false]][input];
      let confirmed = 10;
      let visible = 10;
      outcomes.forEach((accepted, i) => {
        const previous = visible; visible++;
        trace.push(`Operation ${i + 1}: optimistic count ${visible}.`);
        if (accepted) { confirmed++; trace.push("Server accepts the like."); }
        else { if (repaired) visible = previous; trace.push(`Server rejects: ${repaired ? `restore ${previous}` : `leave optimistic count ${visible}`}.`); }
      });
      value = visible; correct = visible === confirmed;
      preview.push(`Confirmed likes: ${confirmed}`, `Displayed likes: ${visible}`, "Pending operations: 0"); break;
    }
    case "debounce": {
      const edits = [ [{ at: 0, query: "a" }], [{ at: 0, query: "a" }, { at: 80, query: "ab" }, { at: 160, query: "abc" }], [{ at: 0, query: "a" }, { at: 500, query: "ab" }], [{ at: 0, query: "a" }, { at: 500, query: "ab" }, { at: 580, query: "abc" }] ][input];
      let timers: { due: number; query: string }[] = [];
      const requests: string[] = [];
      const fireUntil = (at: number) => { for (const timer of timers.filter(t => t.due <= at)) { requests.push(timer.query); trace.push(`${timer.due} ms: search '${timer.query}'.`); } timers = timers.filter(t => t.due > at); };
      for (const edit of edits) { fireUntil(edit.at); if (repaired && timers.length) { trace.push(`${edit.at} ms: cancel pending search '${timers[0].query}'.`); timers = []; } timers.push({ due: edit.at + 300, query: edit.query }); trace.push(`${edit.at} ms: type '${edit.query}', schedule search at ${edit.at + 300} ms.`); }
      fireUntil(Infinity);
      value = requests.length; correct = requests.at(-1) === edits.at(-1)?.query;
      preview.push(`Input: ${edits.at(-1)?.query}`, `Requests: ${requests.join(" → ")}`); break;
    }
    case "state-sources": {
      let url = "all", control = "all", rows = "all";
      const target = ["shipped", "paid", "shipped", "archived"][input];
      if (input === 0) { control = target; if (repaired) url = target; rows = url; trace.push("Select shipped in the filter control."); }
      else { url = target; control = input === 1 ? "shipped" : "all"; rows = url; trace.push(["", "Browser Back changes URL to paid.", "Refresh URL with status=shipped.", "Open direct URL with status=archived."][input]); }
      if (repaired) { control = url; rows = url; trace.push("Derive control value and row query from the validated URL status."); }
      else trace.push("Local control state and URL query remain independent.");
      correct = control === target && url === target && rows === target; value = Number(correct);
      preview.push(`URL: ?status=${url}`, `Selected filter: ${control}`, `Rows loaded for: ${rows}`); break;
    }
  }
  return { value, correct, trace, preview };
}
export function frontendPassed(result: FrontendObservation, expected: number) {
  return result.correct && result.value === expected;
}
