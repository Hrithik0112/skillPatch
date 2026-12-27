export type Strategy = "broken" | "debounced" | "guarded";

export type TraceEvent = {
  at: number;
  requestId: number;
  kind: "intent" | "start" | "resolve" | "commit" | "ignore" | "reset" | "error";
  query: string;
  detail: string;
};

export type ScenarioRequest = {
  id: number;
  query: string;
  startAt: number;
  delayMs: number;
  result: string;
  fails?: boolean;
};

export type Scenario = { id: string; requests: ScenarioRequest[]; resetAt?: number };

export const raceScenario: Scenario = {
  id: "race-search",
  requests: [
    { id: 1, query: "Delhi", startAt: 0, delayMs: 900, result: "India Gate" },
    { id: 2, query: "Mumbai", startAt: 150, delayMs: 200, result: "Gateway of India" },
  ],
};

export const DEBOUNCE_MS = 100;

export function runScenario(scenario: Scenario, strategy: Strategy) {
  type Action = { at: number; kind: "reset" } |
    { at: number; kind: "intent" | "start" | "resolve"; request: ScenarioRequest };
  const order = { reset: 0, intent: 1, start: 2, resolve: 3 };
  const actions: Action[] = scenario.requests.flatMap(request => {
    const start = request.startAt + (strategy === "debounced" ? DEBOUNCE_MS : 0);
    return [
      { at: request.startAt, kind: "intent", request },
      { at: start, kind: "start", request },
      { at: start + request.delayMs, kind: "resolve", request },
    ];
  });
  if (scenario.resetAt !== undefined) actions.push({ at: scenario.resetAt, kind: "reset" });
  actions.sort((a, b) => a.at - b.at || order[a.kind] - order[b.kind]);
  const trace: TraceEvent[] = [];
  const started = new Set<number>();
  let latestId: number | null = null;
  let renderedQuery: string | null = null;
  let result: string | null = null;
  let error: string | null = null;

  for (const action of actions) {
    if (action.kind === "reset") {
      latestId = null;
      renderedQuery = result = error = null;
      trace.push({ at: action.at, kind: "reset", requestId: 0, query: "", detail: "Search reset" });
      continue;
    }

    const { request: { id, query, result: value, fails }, at, kind } = action;
    const add = (kind: TraceEvent["kind"], detail: string) => trace.push({ at, requestId: id, kind, query, detail });
    if (kind === "intent") {
      latestId = id;
      error = null;
      add("intent", `Latest input: ${query}`);
    } else if (kind === "start") {
      if (strategy === "debounced" && latestId !== id) continue;
      started.add(id);
      add("start", `${query} request starts`);
    } else if (started.has(id)) {
      add("resolve", `${query} response arrives`);
      if (strategy === "guarded" && id !== latestId) {
        add("ignore", `Ignored stale response for ${query}`);
      } else if (fails) {
        renderedQuery = result = null;
        error = query;
        add("error", `${query} request failed`);
      } else {
        renderedQuery = query;
        result = value;
        error = null;
        add("commit", `${query} result is rendered`);
      }
    }
  }

  return { trace, latestId, renderedQuery, result, error };
}
