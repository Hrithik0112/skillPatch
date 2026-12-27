"use client";

import { useState } from "react";
import { LessonWorkspace } from "@/components/lesson-workspace";
import { Button } from "@/components/ui/button";
import { databaseLabs, simulateDatabase, type DatabaseId, type Observation } from "@/lib/labs/database";

export function DatabaseLab({ id }: { id: DatabaseId }) {
  const lab = databaseLabs[id];
  const [fixed, setFixed] = useState(false);
  const [size, setSize] = useState(id === "deadlocks" ? 1 : 10);
  const [fail, setFail] = useState(true);
  const [result, setResult] = useState<Observation | null>(null);
  const [checks, setChecks] = useState<{ label: string; result: Observation; pass: boolean }[] | null>(null);
  const sizes = id === "missing-index" ? [10, 100, 1000, 10000] : id === "transactions" ? [5, 25, 50] : id === "deadlocks" ? [1, 2, 3, 5] : [1, 5, 10, 25];
  const reset = () => { setResult(null); setChecks(null); };
  function verify() {
    const scenarios = id === "transactions" ? [{ size: 5, fail: false }, { size: 25, fail: true }, { size: 50, fail: true }, { size: 50, fail: false }] : (id === "n-plus-one" ? [0, 1, 10, 100] : sizes).map(size => ({ size, fail: false }));
    setChecks(scenarios.map(scenario => {
      const result = simulateDatabase(id, fixed, scenario.size, scenario.fail);
      return { label: `${scenario.size} ${id === "transactions" ? `transferred · credit ${scenario.fail ? "fails" : "succeeds"}` : id === "deadlocks" ? "opposing transfer pairs" : id === "missing-index" ? "rows" : id === "lost-updates" ? "workers" : "users"}`, result, pass: id === "missing-index" || id === "n-plus-one" ? result.value <= result.expected : result.value === result.expected };
    }));
  }
  return <LessonWorkspace lessonId={id} number={lab.number} title={lab.title} topic="Databases and data access" prompt={lab.description} checks={<>
    <p>Choose a repair, replay the scenario, then verify its behavior across different inputs.</p>
    <fieldset><legend>Implementation</legend>{[false, true].map(choice => <label className="lesson-choice" key={String(choice)}><input type="radio" name="database-strategy" checked={fixed === choice} onChange={() => { setFixed(choice); reset(); }} />{choice ? lab.fixed : lab.broken}</label>)}</fieldset>
    <pre className="source-view"><code>{lab.code[fixed ? 1 : 0]}</code></pre>
    {id === "missing-index" && <p>An index costs storage and write work. This exercise models one selective equality lookup.</p>}
    <Button onClick={verify}>Run verification</Button>
    {checks && <div aria-live="polite"><p><b>{checks.filter(c => c.pass).length} / {checks.length} scenarios passed</b></p><ul className="verification-list">{checks.map(c => <li key={c.label}><strong>{c.pass ? "Pass" : "Fail"} · {c.label}</strong><small>{c.result.metric}: {c.result.value}. {id === "missing-index" || id === "n-plus-one" ? "Budget" : "Expected"}: {c.result.expected}.</small></li>)}</ul></div>}
  </>}>
    <div className="lesson-sim-head"><div><p className="context">DATABASE SIMULATOR</p><h2>Inspect the execution</h2></div><span className="bench-state">{fixed ? "Patched" : "Original"}</span></div>
    <p className="database-disclaimer">Deterministic simulation · no live database or credentials needed</p>
    <label className="database-input">{id === "transactions" ? "Transfer amount" : id === "deadlocks" ? "Opposing transfer pairs" : id === "lost-updates" ? "Concurrent workers" : id === "missing-index" ? "Table rows" : "Users on the page"}<select value={size} onChange={e => { setSize(Number(e.target.value)); reset(); }}>{sizes.map(n => <option key={n} value={n}>{n.toLocaleString()}</option>)}</select></label>
    {id === "transactions" && <label className="lesson-choice"><input type="checkbox" checked={fail} onChange={e => { setFail(e.target.checked); reset(); }} />Fail the credit after the debit</label>}
    <div className="counter-display"><small>{result?.metric ?? "Ready to inspect"}</small><strong aria-live="polite">{result?.value ?? "—"}</strong></div>
    <div className="actions"><Button onClick={() => setResult(simulateDatabase(id, fixed, size, fail))}>Run scenario</Button><Button variant="outline" onClick={reset}>Reset evidence</Button></div>
    <div className="timeline-events closure-events database-trace" aria-live="polite">{result ? result.trace.map((line, i) => <div className="trace-row" key={i}><span className="trace-time">{i + 1}</span><span>{line}</span></div>) : <p>Run the original implementation, inspect the evidence, and explain the cause to the coach.</p>}</div>
  </LessonWorkspace>;
}
