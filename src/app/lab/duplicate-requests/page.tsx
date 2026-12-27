"use client";

import { useEffect, useRef, useState } from "react";
import { LessonWorkspace } from "@/components/lesson-workspace";
import { Button } from "@/components/ui/button";

type Strategy = "allow" | "pending-guard";
type Event = { at: number; detail: string; saved: number };
const strategies: Record<Strategy, { label: string; code: string }> = {
  allow: { label: "Send every click", code: "async function saveTask(task) {\n  await createTask(task);\n}" },
  "pending-guard": { label: "Block clicks while saving", code: "async function saveTask(task) {\n  if (saving) return;\n  setSaving(true);\n  try { await createTask(task); }\n  finally { setSaving(false); }\n}" },
};

function run(clicks: number[], strategy: Strategy, delay = 450): Event[] {
  const actions = clicks.flatMap((at, index) => [
    { at, kind: "click" as const, index },
    { at: at + delay, kind: "finish" as const, index },
  ]).sort((a, b) => a.at - b.at || (a.kind === "finish" ? -1 : 1));
  let pending = 0;
  let saved = 0;
  const accepted = new Set<number>();
  const events: Event[] = [];
  for (const action of actions) {
    if (action.kind === "click") {
      if (strategy === "pending-guard" && pending > 0) {
        events.push({ at: action.at, saved, detail: `Click ${action.index + 1} ignored because a save is already in progress.` });
      } else {
        pending += 1; accepted.add(action.index);
        events.push({ at: action.at, saved, detail: `Click ${action.index + 1} sends a create request.` });
      }
    } else if (accepted.has(action.index)) {
      pending -= 1; saved += 1;
      events.push({ at: action.at, saved, detail: `Request ${action.index + 1} completes. Saved tasks: ${saved}.` });
    }
  }
  return events;
}

const cases = [
  { label: "One click", clicks: [0], expected: 1 },
  { label: "Rapid double-click", clicks: [0, 80], expected: 1 },
  { label: "Three clicks while pending", clicks: [0, 80, 160], expected: 1 },
  { label: "A new save after the first completes", clicks: [0, 550], expected: 2 },
];

export default function DuplicateRequestsLab() {
  const [strategy, setStrategy] = useState<Strategy>("allow");
  const [saved, setSaved] = useState(0);
  const [events, setEvents] = useState<Event[]>([]);
  const [checks, setChecks] = useState<{ label: string; expected: number; actual: number; passed: boolean }[] | null>(null);
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function replay() {
    timers.current.forEach(clearTimeout); timers.current = [];
    setSaved(0); setEvents([]); setChecks(null); setRunning(true);
    const trace = run([0, 100], strategy);
    for (const event of trace) timers.current.push(setTimeout(() => {
      setSaved(event.saved); setEvents(current => [...current, event]);
    }, event.at));
    timers.current.push(setTimeout(() => setRunning(false), Math.max(...trace.map(event => event.at)) + 80));
  }

  function verify() {
    setChecks(cases.map(test => {
      const actual = run(test.clicks, strategy).at(-1)?.saved ?? 0;
      return { label: test.label, expected: test.expected, actual, passed: actual === test.expected };
    }));
  }

  return <LessonWorkspace lessonId="duplicate-requests" number="03" topic="Request handling" title="One click, two tasks" prompt="A user double-clicks Save because the network feels slow. Reproduce the duplicate, then make sure one intended save creates one task." checks={<>
    <p>Choose a change and verify it against four click patterns.</p>
    <fieldset disabled={running}><legend>Patch strategy</legend>{(Object.keys(strategies) as Strategy[]).map(key => <label key={key} className="lesson-choice"><input type="radio" name="duplicate-strategy" checked={strategy === key} onChange={() => { setStrategy(key); setChecks(null); }} /> {strategies[key].label}</label>)}</fieldset>
    <pre className="source-view"><code>{strategies[strategy].code}</code></pre>
    <Button onClick={verify}>Run verification</Button>
    {checks && <div aria-live="polite"><p><b>{checks.filter(check => check.passed).length} / {checks.length} checks passed</b></p><ul className="verification-list">{checks.map(check => <li key={check.label}><strong>{check.passed ? "Pass" : "Fail"} · {check.label}</strong><small>Expected saved tasks: {check.expected}. Observed: {check.actual}.</small></li>)}</ul></div>}
  </>}>
    <div className="lesson-sim-head"><div><p className="context">SAVE REQUEST DEMO</p><h2>Task list</h2></div><span className="bench-state">{running ? "Saving…" : "Ready"}</span></div>
    <div className="task-preview"><span aria-hidden="true">＋</span><div><strong>Review pull request</strong><small>New task · Save once</small></div></div>
    <div className="counter-display task-count"><small>Tasks created</small><strong aria-live="polite">{saved}</strong></div>
    <div className="actions"><Button onClick={replay} disabled={running}>{running ? "Saving…" : "Double-click Save"}</Button><Button variant="outline" onClick={() => { timers.current.forEach(clearTimeout); timers.current = []; setSaved(0); setEvents([]); setChecks(null); setRunning(false); }}>Reset</Button></div>
    <div className="timeline-events closure-events" aria-live="polite">{events.length ? events.map((event, index) => <div className="trace-row" key={index}><span className="trace-time">{event.at}ms</span><span>{event.detail}</span></div>) : <p>Two clicks arrive before the first save request finishes.</p>}</div>
    <p className="closure-note">{saved > 1 ? "The same user action created duplicate tasks." : saved === 1 && events.length ? "One task was created for the two rapid clicks." : ""}</p>
  </LessonWorkspace>;
}
