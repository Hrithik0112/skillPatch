export type Strategy = "broken" | "guarded";

export type TraceEvent = {
  at: number;
  requestId: number;
  kind: "start" | "resolve" | "commit" | "ignore";
  query: string;
  detail: string;
};

export type ScenarioRequest = {
  id: number;
  query: string;
  startAt: number;
  delayMs: number;
  result: string;
};

export type Scenario = { id: string; requests: ScenarioRequest[] };

export const raceScenario: Scenario = {
  id: "race-search",
  requests: [
    { id: 1, query: "Delhi", startAt: 0, delayMs: 900, result: "India Gate" },
    { id: 2, query: "Mumbai", startAt: 150, delayMs: 200, result: "Gateway of India" },
  ],
};

export function runScenario(scenario: Scenario, strategy: Strategy) {
  const events: Array<TraceEvent & { sequence: number }> = [];
  let sequence = 0;
  let renderedQuery: string | null = null;
  let result: string | null = null;

  for (const request of scenario.requests) {
    events.push({ at: request.startAt, requestId: request.id, kind: "start", query: request.query, detail: `Request ${request.id} starts; latest intent is ${request.query}`, sequence: sequence++ });
    events.push({ at: request.startAt + request.delayMs, requestId: request.id, kind: "resolve", query: request.query, detail: `${request.query} response arrives`, sequence: sequence++ });
  }

  const intents = [...scenario.requests].sort((a, b) => a.startAt - b.startAt || a.id - b.id);
  const currentAt = (at: number) => intents.filter((r) => r.startAt <= at).at(-1)?.id ?? null;
  for (const request of scenario.requests) {
    const at = request.startAt + request.delayMs;
    const eligible = strategy === "broken" || currentAt(at) === request.id;
    events.push({ at, requestId: request.id, kind: eligible ? "commit" : "ignore", query: request.query,
      detail: eligible ? `${request.query} result is rendered` : `Ignore stale ${request.query} response`, sequence: sequence++ });
  }

  const ordered = events.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
  for (const event of ordered) {
    if (event.kind === "commit") { renderedQuery = event.query; result = scenario.requests.find((r) => r.id === event.requestId)?.result ?? null; }
  }
  const trace = ordered.map((event) => ({
    at: event.at,
    requestId: event.requestId,
    kind: event.kind,
    query: event.query,
    detail: event.detail,
  }));
  return { trace, latestId: intents.at(-1)?.id ?? null, renderedQuery, result };
}
