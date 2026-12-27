"use client";

import { useState } from "react";
import { LessonWorkspace } from "@/components/lesson-workspace";
import { Button } from "@/components/ui/button";
import { reliabilityLabs, simulateReliability, reliabilityPassed, type ReliabilityId, type ReliabilityObservation } from "@/lib/labs/reliability";

export function ReliabilityLab({ id }: { id: ReliabilityId }) {
  const lab = reliabilityLabs[id];
  const [repaired, setRepaired] = useState(false);
  const [scenarioIndex, setScenarioIndex] = useState(1);
  const [result, setResult] = useState<ReliabilityObservation | null>(null);
  const [checks, setChecks] = useState<{ label: string; observed: number; expected: number; passed: boolean }[] | null>(null);
  const clear = () => { setResult(null); setChecks(null); };
  const scenario = lab.scenarios[scenarioIndex];
  return <LessonWorkspace lessonId={id} number={lab.number} title={lab.title} topic="Deployment and production reliability" prompt={lab.description} checks={<>
    <p>Compare implementations, run the scenario again, then verify all four cases.</p>
    <fieldset><legend>Implementation</legend>{[false, true].map(choice => <label className="lesson-choice" key={String(choice)}><input type="radio" name="reliability-strategy" checked={repaired === choice} onChange={() => { setRepaired(choice); clear(); }} />{choice ? lab.fixed : lab.broken}</label>)}</fieldset>
    <pre className="source-view"><code>{lab.code[repaired ? 1 : 0]}</code></pre>
    <Button onClick={() => setChecks(lab.scenarios.map(s => { const result = simulateReliability(id, repaired, s.input); return { label: s.label, observed: result.value, expected: s.expected, passed: reliabilityPassed(result, s.expected) }; }))}>Run verification</Button>
    {checks && <div aria-live="polite"><p><b>{checks.filter(c => c.passed).length} / {checks.length} scenarios passed</b></p><ul className="verification-list">{checks.map(c => <li key={c.label}><strong>{c.passed ? "Pass" : "Fail"} · {c.label}</strong><small>{lab.metric}: {c.observed}. Expected: {c.expected}.</small></li>)}</ul></div>}
  </>}>
    <div className="lesson-sim-head"><div><p className="context">PRODUCTION RELIABILITY SIMULATOR</p><h2>Follow the deployment</h2></div><span className="bench-state">{repaired ? "Patched" : "Original"}</span></div>
    <p className="database-disclaimer">Deterministic teaching model · no infrastructure changes or external calls</p>
    <label className="database-input">Scenario<select value={scenarioIndex} onChange={e => { setScenarioIndex(Number(e.target.value)); clear(); }}>{lab.scenarios.map((s, i) => <option key={s.label} value={i}>{s.label}</option>)}</select></label>
    <div className="counter-display"><small>{lab.metric}</small><strong aria-live="polite">{result?.value ?? "—"}</strong></div>
    {result && !result.correct && <p className="closure-note">The observed state violates this scenario’s correctness rule.</p>}
    {result && <div className="frontend-preview" aria-label="Simulated deployment result"><p className="context">RESULT PREVIEW</p>{result.preview.map(line => <p key={line}>{line}</p>)}</div>}
    <div className="actions"><Button onClick={() => setResult(simulateReliability(id, repaired, scenario.input))}>Run scenario</Button><Button variant="outline" onClick={clear}>Reset evidence</Button></div>
    <div className="timeline-events closure-events database-trace" aria-live="polite">{result ? result.trace.map((line, i) => <div className="trace-row" key={i}><span className="trace-time">{i + 1}</span><span>{line}</span></div>) : <p>Run the original implementation. Inspect the evidence and explain the failure to the coach.</p>}</div>
  </LessonWorkspace>;
}
