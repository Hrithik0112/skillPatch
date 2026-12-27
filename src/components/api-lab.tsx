"use client";

import { useState } from "react";
import { LessonWorkspace } from "@/components/lesson-workspace";
import { Button } from "@/components/ui/button";
import { apiLabs, simulateApi, type ApiId, type ApiObservation } from "@/lib/labs/api";

export function ApiLab({ id }: { id: ApiId }) {
  const lab = apiLabs[id];
  const [repaired, setRepaired] = useState(false);
  const [scenarioIndex, setScenarioIndex] = useState(1);
  const [result, setResult] = useState<ApiObservation | null>(null);
  const [checks, setChecks] = useState<{ label: string; observed: number; expected: number }[] | null>(null);
  const clear = () => { setResult(null); setChecks(null); };
  const scenario = lab.scenarios[scenarioIndex];
  return <LessonWorkspace lessonId={id} number={lab.number} title={lab.title} topic="APIs and external services" prompt={lab.description} checks={<>
    <p>Compare implementations, run the scenario again, then verify all four cases.</p>
    <fieldset><legend>Implementation</legend>{[false, true].map(choice => <label className="lesson-choice" key={String(choice)}><input type="radio" name="api-strategy" checked={repaired === choice} onChange={() => { setRepaired(choice); clear(); }} />{choice ? lab.fixed : lab.broken}</label>)}</fieldset>
    <pre className="source-view"><code>{lab.code[repaired ? 1 : 0]}</code></pre>
    <Button onClick={() => setChecks(lab.scenarios.map(s => ({ label: s.label, observed: simulateApi(id, repaired, s.input).value, expected: s.expected })))}>Run verification</Button>
    {checks && <div aria-live="polite"><p><b>{checks.filter(c => c.observed === c.expected).length} / {checks.length} scenarios passed</b></p><ul className="verification-list">{checks.map(c => <li key={c.label}><strong>{c.observed === c.expected ? "Pass" : "Fail"} · {c.label}</strong><small>{lab.metric}: {c.observed}. Expected: {c.expected}.</small></li>)}</ul></div>}
  </>}>
    <div className="lesson-sim-head"><div><p className="context">API SIMULATOR</p><h2>Follow the request</h2></div><span className="bench-state">{repaired ? "Patched" : "Original"}</span></div>
    <p className="database-disclaimer">Deterministic teaching model · no external requests or service credentials</p>
    <label className="database-input">{lab.inputLabel}<select value={scenarioIndex} onChange={e => { setScenarioIndex(Number(e.target.value)); clear(); }}>{lab.scenarios.map((s, i) => <option key={s.label} value={i}>{s.label}</option>)}</select></label>
    <div className="counter-display"><small>{lab.metric}</small><strong aria-live="polite">{result?.value ?? "—"}</strong></div>
    <div className="actions"><Button onClick={() => setResult(simulateApi(id, repaired, scenario.input))}>Run scenario</Button><Button variant="outline" onClick={clear}>Reset evidence</Button></div>
    <div className="timeline-events closure-events database-trace" aria-live="polite">{result ? result.trace.map((line, i) => <div className="trace-row" key={i}><span className="trace-time">{i + 1}</span><span>{line}</span></div>) : <p>Run the original request flow. Inspect the evidence and explain the failure to the coach.</p>}</div>
  </LessonWorkspace>;
}
