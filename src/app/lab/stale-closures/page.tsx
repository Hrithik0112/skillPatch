"use client";

import { useEffect, useRef, useState } from "react";
import { LessonWorkspace } from "@/components/lesson-workspace";
import { Button } from "@/components/ui/button";

type Strategy = "captured" | "functional" | "ref";
type Event = { at: number; detail: string; count: number };
const strategies: Record<Strategy, { label: string; code: string }> = {
  captured: { label: "Write the captured value", code: "setTimeout(() => {\n  setCount(count + 1);\n}, 500);" },
  functional: { label: "Use a functional update", code: "setTimeout(() => {\n  setCount(current => current + 1);\n}, 500);" },
  ref: { label: "Read the latest value from a ref", code: "setTimeout(() => {\n  countRef.current += 1;\n  setCount(countRef.current);\n}, 500);" },
};

function run(clicks: number[], strategy: Strategy): Event[] {
  const actions = clicks.flatMap((at, index) => [
    { at, kind: "click" as const, index },
    { at: at + 500, kind: "fire" as const, index },
  ]).sort((a, b) => a.at - b.at || (a.kind === "click" ? -1 : 1));
  let count = 0;
  const captured = new Map<number, number>();
  const events: Event[] = [];
  for (const action of actions) {
    if (action.kind === "click") {
      captured.set(action.index, count);
      events.push({ at: action.at, count, detail: `Click ${action.index + 1} schedules a callback with count = ${count}.` });
    } else {
      count = strategy === "captured" ? (captured.get(action.index) ?? count) + 1 : count + 1;
      events.push({ at: action.at, count, detail: `Callback ${action.index + 1} runs and writes count = ${count}.` });
    }
  }
  return events;
}

const cases = [
  { label: "Two clicks before either callback", clicks: [0, 100], expected: 2 },
  { label: "One delayed click", clicks: [0], expected: 1 },
  { label: "Clicks after each callback", clicks: [0, 600], expected: 2 },
  { label: "Three overlapping callbacks", clicks: [0, 80, 160], expected: 3 },
];

export default function StaleClosuresLab() {
  const [strategy, setStrategy] = useState<Strategy>("captured");
  const [count, setCount] = useState(0);
  const [events, setEvents] = useState<Event[]>([]);
  const [checks, setChecks] = useState<{ label: string; expected: number; actual: number; passed: boolean }[] | null>(null);
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function replay() {
    timers.current.forEach(clearTimeout); timers.current = [];
    setCount(0); setEvents([]); setChecks(null); setRunning(true);
    const trace = run([0, 120], strategy);
    for (const event of trace) timers.current.push(setTimeout(() => {
      setCount(event.count); setEvents(current => [...current, event]);
    }, event.at));
    timers.current.push(setTimeout(() => setRunning(false), Math.max(...trace.map(event => event.at)) + 80));
  }

  function verify() {
    setChecks(cases.map(test => {
      const actual = run(test.clicks, strategy).at(-1)?.count ?? 0;
      return { label: test.label, expected: test.expected, actual, passed: actual === test.expected };
    }));
  }

  return <LessonWorkspace lessonId="stale-closures" number="02" topic="React state" title="The callback remembers" prompt="Two delayed increments should make the counter reach 2. Run the callbacks and inspect what value each one writes." checks={<>
    <p>Choose a fix and run it against four timing patterns.</p>
    <fieldset disabled={running}><legend>Patch strategy</legend>{(Object.keys(strategies) as Strategy[]).map(key => <label key={key} className="lesson-choice"><input type="radio" name="closure-strategy" checked={strategy === key} onChange={() => { setStrategy(key); setChecks(null); }} /> {strategies[key].label}</label>)}</fieldset>
    <pre className="source-view"><code>{strategies[strategy].code}</code></pre>
    <Button onClick={verify}>Run verification</Button>
    {checks && <div aria-live="polite"><p><b>{checks.filter(check => check.passed).length} / {checks.length} checks passed</b></p><ul className="verification-list">{checks.map(check => <li key={check.label}><strong>{check.passed ? "Pass" : "Fail"} · {check.label}</strong><small>Expected count: {check.expected}. Observed: {check.actual}.</small></li>)}</ul></div>}
  </>}>
    <div className="lesson-sim-head"><div><p className="context">COUNTING DEMO</p><h2>Delayed increments</h2></div><span className="bench-state">{running ? "Callbacks running" : "Ready"}</span></div>
    <div className="counter-display"><small>Current count</small><strong aria-live="polite">{count}</strong></div>
    <div className="actions"><Button onClick={replay} disabled={running}>{running ? "Running…" : "Queue two increments"}</Button><Button variant="outline" onClick={() => { timers.current.forEach(clearTimeout); timers.current = []; setCount(0); setEvents([]); setChecks(null); setRunning(false); }}>Reset</Button></div>
    <div className="timeline-events closure-events" aria-live="polite">{events.length ? events.map((event, index) => <div className="trace-row" key={index}><span className="trace-time">{event.at}ms</span><span>{event.detail}</span></div>) : <p>Run the demo. Both callbacks are scheduled before either one runs.</p>}</div>
    <p className="closure-note">{count === 1 && events.length ? "Both callbacks wrote from the same old value, so one increment disappeared." : count === 2 ? "Both increments were preserved." : ""}</p>
  </LessonWorkspace>;
}
