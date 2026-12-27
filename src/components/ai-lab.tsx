"use client";

import { useState } from "react";
import { LessonWorkspace } from "@/components/lesson-workspace";
import { Button } from "@/components/ui/button";
import { aiLabs, simulateAi, aiPassed, type AiId, type AiObservation } from "@/lib/labs/ai";

export function AiLab({ id }: { id: AiId }) {
  const lab = aiLabs[id];
  const [repaired, setRepaired] = useState(false);
  const [scenarioIndex, setScenarioIndex] = useState(1);
  const [result, setResult] = useState<AiObservation | null>(null);
  const [checks, setChecks] = useState<{ label: string; observed: number; expected: number; passed: boolean }[] | null>(null);
  const clear = () => { setResult(null); setChecks(null); };
  const scenario = lab.scenarios[scenarioIndex];

  return <LessonWorkspace lessonId={id} number={lab.number} title={lab.title} topic="AI engineering" prompt={lab.description} checks={<>
    <p>Compare implementations, run the scenario again, then verify all four cases.</p>
    <fieldset><legend>Implementation</legend>{[false, true].map(choice => <label className="lesson-choice" key={String(choice)}><input type="radio" name="ai-strategy" checked={repaired === choice} onChange={() => { setRepaired(choice); clear(); }} />{choice ? lab.fixed : lab.broken}</label>)}</fieldset>
    <pre className="source-view"><code>{lab.code[repaired ? 1 : 0]}</code></pre>
    <Button onClick={() => setChecks(lab.scenarios.map(s => { const observation = simulateAi(id, repaired, s.input); return { label: s.label, observed: observation.value, expected: s.expected, passed: aiPassed(observation, s.expected) }; }))}>Run verification</Button>
    {checks && <div aria-live="polite"><p><b>{checks.filter(check => check.passed).length} / {checks.length} scenarios passed</b></p><ul className="verification-list">{checks.map(check => <li key={check.label}><strong>{check.passed ? "Pass" : "Fail"} · {check.label}</strong><small>{lab.metric}: {check.observed}. Expected: {check.expected}.</small></li>)}</ul></div>}
  </>}>
    <div className="lesson-sim-head"><div><p className="context">AI SYSTEMS SIMULATOR</p><h2>Inspect the pipeline</h2></div><span className="bench-state">{repaired ? "Patched" : "Original"}</span></div>
    <p className="database-disclaimer">Deterministic teaching model · no model inference, tool execution, or external calls</p>
    <label className="database-input">Scenario<select value={scenarioIndex} onChange={event => { setScenarioIndex(Number(event.target.value)); clear(); }}>{lab.scenarios.map((item, index) => <option key={item.label} value={index}>{item.label}</option>)}</select></label>
    <div className="counter-display"><small>{lab.metric}</small><strong aria-live="polite">{result?.value ?? "—"}</strong></div>
    {result && !result.correct && <p className="closure-note">The observed state violates this scenario’s correctness rule.</p>}
    {result && <div className="frontend-preview" aria-label="Simulated AI pipeline result"><p className="context">RESULT PREVIEW</p>{result.preview.map(line => <p key={line}>{line}</p>)}</div>}
    <div className="actions"><Button onClick={() => setResult(simulateAi(id, repaired, scenario.input))}>Run scenario</Button><Button variant="outline" onClick={clear}>Reset evidence</Button></div>
    <div className="timeline-events closure-events database-trace" aria-live="polite">{result ? result.trace.map((line, index) => <div className="trace-row" key={index}><span className="trace-time">{index + 1}</span><span>{line}</span></div>) : <p>Run the original implementation. Inspect the evidence and explain the failure to the coach.</p>}</div>
  </LessonWorkspace>;
}
