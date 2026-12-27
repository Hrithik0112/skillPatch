import { DEBOUNCE_MS, raceScenario, runScenario, type ScenarioRequest, type Strategy } from "./engine";

const request = (id: number, startAt: number, delayMs: number, query = String(id), fails = false): ScenarioRequest =>
  ({ id, startAt, delayMs, query, result: `Result ${id}`, fails });

export const strategies = {
  broken: { label: "Commit every response", code: "async function onSearch(query) {\n  const result = await fakeSearch(query);\n  setResults(result);\n}" },
  debounced: { label: `Debounce by ${DEBOUNCE_MS} ms`, code: `const onSearch = debounce(async (query) => {\n  setResults(await fakeSearch(query));\n}, ${DEBOUNCE_MS});` },
  guarded: { label: "Check request identity", code: "let latestId = 0;\nasync function onSearch(query) {\n  const id = ++latestId;\n  try {\n    const result = await fakeSearch(query);\n    if (id === latestId) setResults(result);\n  } catch (error) {\n    if (id === latestId) showError(error);\n  }\n}\nfunction reset() {\n  ++latestId;\n  clearResults();\n}" },
};

export const verificationCases = [
  { label: "Reverse completion order", requests: raceScenario.requests, expected: ["2:commit"] },
  { label: "Older response while newer is pending", requests: [request(1, 0, 250), request(2, 150, 450)], expected: ["2:commit"] },
  { label: "Sequential searches", requests: [request(1, 0, 100), request(2, 300, 100)], expected: ["1:commit", "2:commit"] },
  { label: "Three overlapping requests", requests: [request(1, 0, 900), request(2, 150, 500), request(3, 300, 100)], expected: ["3:commit"] },
  { label: "Repeated query text", requests: [request(1, 0, 900, "Delhi"), request(2, 150, 450, "Mumbai"), request(3, 300, 100, "Delhi")], expected: ["3:commit"] },
  { label: "Reset with a request pending", requests: [request(1, 0, 900)], resetAt: 400, expected: [] },
  { label: "Older response after newer error", requests: [request(1, 0, 900), request(2, 150, 200, "Mumbai", true)], expected: ["2:error"] },
];

export function verifyPatch(strategy: Strategy) {
  return verificationCases.map(({ label, requests, resetAt, expected }) => {
    const { trace } = runScenario({ id: label, requests, resetAt }, strategy);
    const observed = trace.filter(event => event.kind === "commit" || event.kind === "error")
      .map(event => `${event.requestId}:${event.kind}`);
    return { label, expected, observed, passed: expected.join() === observed.join() };
  });
}

export const transferScenario = {
  id: "profiles",
  requests: [request(1, 0, 820, "Asha"), request(2, 160, 150, "Kabir"), request(3, 330, 120, "Meera")],
};
