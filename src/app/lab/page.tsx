"use client";

import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { RecordExplanation, SpokenHint, VoiceSpinner } from "@/components/voice";
import { Repair } from "@/components/repair";
import { Header } from "@/components/header";
import { Trace } from "@/components/trace";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useRef, useState } from "react";
import { raceScenario, runScenario, type TraceEvent } from "@/lib/lab/engine";

type Feedback = {
  locale: string;
  concepts: { id: string; status: "present" | "partial" | "missing"; evidence: string }[];
  feedback: string;
  nextQuestion: string;
  model: string;
  latencyMs: number;
  source: "live";
};

export default function Lab() {
  const [events, setEvents] = useState<TraceEvent[]>([]);
  const [query, setQuery] = useState("—");
  const [rendered, setRendered] = useState("No results yet");
  const [running, setRunning] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [locale, setLocale] = useState("en-IN");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [coachError, setCoachError] = useState("");
  const [coaching, setCoaching] = useState(false);
  const [view, setView] = useState<"trace" | "source">("trace");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setEvents([]); setQuery("—"); setRendered("No results yet"); setRunning(false); setFeedback(null); setFeedbackOpen(false); setCoachError("");
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const reproduce = () => {
    reset();
    setRunning(true);
    const result = runScenario(raceScenario, "broken");
    const total = Math.max(...result.trace.map((event) => event.at));
    for (const event of result.trace) {
      timers.current.push(setTimeout(() => {
        setEvents((current) => [...current, event]);
        if (event.kind === "intent") setQuery(event.query);
        if (event.kind === "commit") {
          const city = raceScenario.requests.find((r) => r.id === event.requestId);
          setRendered(`${city?.query}: ${city?.result}`);
        }
      }, event.at));
    }
    timers.current.push(setTimeout(() => setRunning(false), total + 100));
  };

  const askCoach = async () => {
    setCoaching(true); setFeedback(null); setFeedbackOpen(false); setCoachError("");
    try {
      const response = await fetch("/api/coach", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: "race-search", explanation, outputLocale: locale, stage: "diagnose" }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message || "Coach request failed. Please retry.");
      setFeedback({ ...body, locale } as Feedback);
      setFeedbackOpen(true);
    } catch (error) {
      setCoachError(error instanceof Error ? error.message : "Coach request failed. Please retry.");
    } finally { setCoaching(false); }
  };

  const mismatch = query === "Mumbai" && rendered.startsWith("Delhi:");
  return <>
    <Header lab />
    <main className="container bench">
      <div className="bench-title">
        <div><p className="context">Lab 01 / Asynchronous JavaScript</p><h1>The search that lies</h1></div>
        <span className="bench-state"><i />{running ? "Running" : events.length ? "Run complete" : "Ready to run"}</span>
      </div>
      <div className="workbench">
        <section aria-label="Simulation workspace" className="instrument">
          <SpotlightCard className="monitor" spotlightColor="#ceff86" intensity={0.12}>
            <div className="monitor-title"><span>Search monitor</span><span>Local simulation</span></div>
            <div className="displays">
              <div><small>Latest input</small><strong>{query}</strong></div>
              <div><small>Rendered result</small><strong className={mismatch ? "mismatch" : ""}>{rendered}</strong></div>
            </div>
            <div className="actions">
              <Button onClick={reproduce} disabled={running}>{running ? "Running…" : events.length ? "Replay searches" : "Run searches"}</Button>
              <Button variant="outline" onClick={reset}>Reset</Button>
            </div>
          </SpotlightCard>
          <div className="inspector">
            <div className="switches" aria-label="Inspector view">
              <button aria-pressed={view === "trace"} onClick={() => setView("trace")}>Request trace</button>
              <button aria-pressed={view === "source"} onClick={() => setView("source")}>Source code</button>
            </div>
            {view === "trace" ? <>
              <Trace key={running ? "playing" : "idle"} animate={running} />
              <div className="timeline-events" aria-live="polite">
                {events.length ? events.map((event, i) => <div className="trace-row" key={i}><span className="trace-time">{event.at}ms</span><span>{event.detail}</span></div>) : <p>Run the searches to capture their arrival order.</p>}
              </div>
              {mismatch && <p className="bug-note">Stale response · Delhi overwrote Mumbai.</p>}
            </> : <pre className="source-view"><code>{`async function onSearch(query) {
  const result = await fakeSearch(query);
  setResults(result);
}`}</code></pre>}
          </div>
        </section>
        <aside className="notebook">
          <p className="context">Diagnosis</p><h2>Your field notes</h2>
          <p>Which response reached the screen last? Use the trace to explain why the wrong city appeared.</p>
          <RecordExplanation disabled={coaching} onTranscript={transcript => setExplanation(draft => [draft, transcript].filter(Boolean).join("\n").slice(0, 2000))} />
          <label htmlFor="explanation">Your explanation</label>
          <Textarea id="explanation" value={explanation} maxLength={2000} onChange={e => setExplanation(e.target.value)} placeholder="I expected… but observed…" />
          <div className="coach-controls"><span>{explanation.length} / 2,000</span><label>Reply in <select value={locale} onChange={e => setLocale(e.target.value)}><option value="en-IN">English</option><option value="hi-IN">हिन्दी</option><option value="hi-Latn">Hinglish</option></select></label></div>
          <Button disabled={coaching || !explanation.trim()} onClick={askCoach}>{coaching && <VoiceSpinner />}{coaching ? "Reviewing…" : "Ask the coach"}</Button>
          {feedback && !feedbackOpen && <Button variant="outline" onClick={() => setFeedbackOpen(true)}>View coach feedback</Button>}
        {coachError && <div className="error-message" role="alert">{coachError}</div>}
        </aside>
      </div>
      {feedback && feedbackOpen && <section className="coach-feedback-panel" aria-label="Coach feedback" aria-live="polite">
        <div className="coach-feedback-heading">
          <div className="feedback-top"><span className="live-badge"><i /> LIVE COACH</span><span>{feedback.model} · {(feedback.latencyMs / 1000).toFixed(1)}s</span></div>
          <button className="coach-feedback-close" onClick={() => setFeedbackOpen(false)} aria-label="Close coach feedback">×</button>
        </div>
        <p className="feedback-text">{feedback.feedback}</p>
        <div className="concept-list">{feedback.concepts.map((item) => <div className="concept" key={item.id}><span>{item.id}</span><b className={`status-${item.status}`}>{item.status}</b>{item.evidence && <q>{item.evidence}</q>}</div>)}</div>
        <div className="question"><b>THINK ABOUT THIS</b><SpokenHint key={feedback.nextQuestion + feedback.locale} text={feedback.nextQuestion} locale={feedback.locale} /></div>
      </section>}
      <Repair />
    </main>
  </>;
}
