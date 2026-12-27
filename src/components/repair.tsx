"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { runScenario, type Strategy } from "@/lib/lab/engine";
import { strategies, transferScenario, verifyPatch } from "@/lib/lab/verification";

const storageKey = "skillpatch:race-search:v1";
const subscribe = (listener: () => void) => {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
};
function readProgress() {
  try { return localStorage.getItem(storageKey) === "completed"; } catch { return false; }
}

const choices: Strategy[] = ["debounced", "broken", "guarded"];

export function Repair() {
  const saved = useSyncExternalStore(subscribe, readProgress, () => false);
  const [choice, setChoice] = useState<Strategy>("debounced");
  const [verified, setVerified] = useState<Strategy | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const [complete, setComplete] = useState(false);
  const results = verified ? verifyPatch(verified) : null;
  const passes = results?.every(result => result.passed);
  const expectedProfile = runScenario(transferScenario, "guarded").renderedQuery;

  return <section className="repair notebook" aria-labelledby="repair-title">
    <h2 id="repair-title">Repair and verify</h2>
    <p>Choose a change and run it against seven simulated request sequences.</p>
    <fieldset>
      <legend>Patch strategy</legend>
      {choices.map(strategy => <label key={strategy}>
        <input type="radio" name="patch" checked={choice === strategy}
          onChange={() => { setChoice(strategy); setVerified(null); setAnswer(null); }} /> {strategies[strategy].label}
      </label>)}
    </fieldset>
    <pre className="source-view"><code>{strategies[choice].code}</code></pre>
    <Button onClick={() => setVerified(choice)}>Run verification</Button>
    {results && <div aria-live="polite">
      <p><b>{results.filter(result => result.passed).length} / {results.length} checks passed</b></p>
      <ul className="verification-list">{results.map(result => <li key={result.label}>
        <strong>{result.passed ? "Pass" : "Fail"} · {result.label}</strong>
        <small>Expected: {result.expected.join(", ") || "no updates"}. Observed: {result.observed.join(", ") || "no updates"}.</small>
      </li>)}</ul>
      <p>Numbers refer to request order. A commit displays a result.</p>
    </div>}
    {(passes || saved || complete) && <div className="transfer">
      <h3>Try it on profile switching</h3>
      <p>You open Asha, then Kabir, then Meera. Kabir returns at 310 ms, Meera at 450 ms, and Asha at 820 ms. Whose profile should stay on screen after all three responses have arrived?</p>
      <div className="actions">{transferScenario.requests.map(({ id, query }) => <Button key={id} variant="outline"
        aria-pressed={answer === id} onClick={() => {
          setAnswer(id);
          if (query === expectedProfile) {
            setComplete(true);
            try { localStorage.setItem(storageKey, "completed"); } catch { /* Session still shows completion. */ }
          }
        }}>{query}</Button>)}</div>
      <p aria-live="polite">{answer === null ? (saved || complete ? "Lesson completed on this device." : "") : transferScenario.requests.find(request => request.id === answer)?.query === expectedProfile
        ? "Correct. Meera stays visible because Asha’s late response belongs to an older selection."
        : "Try again. Which profile did you select most recently?"}</p>
    </div>}
  </section>;
}
