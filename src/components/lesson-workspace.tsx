"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RecordExplanation, SpokenHint, VoiceSpinner } from "@/components/voice";

import { databaseIds, databaseLabs, type DatabaseId } from "@/lib/labs/database";

import { apiIds, apiLabs, type ApiId } from "@/lib/labs/api";

import { performanceIds, performanceLabs, type PerformanceId } from "@/lib/labs/performance";

import { distributedIds, distributedLabs, type DistributedId } from "@/lib/labs/distributed";

import { frontendLinks, type FrontendId } from "@/lib/labs/frontend";

import { securityIds, securityLabs, type SecurityId } from "@/lib/labs/security";

import { reliabilityIds, reliabilityLabs, type ReliabilityId } from "@/lib/labs/reliability";
import { aiIds, aiLabs, type AiId } from "@/lib/labs/ai";

type LessonId = "stale-closures" | "duplicate-requests" | DatabaseId | ApiId | PerformanceId | DistributedId | FrontendId | SecurityId | ReliabilityId | AiId;
type Feedback = {
  concepts: { id: string; status: "present" | "partial" | "missing"; evidence: string }[];
  feedback: string;
  nextQuestion: string;
  model: string;
  latencyMs: number;
  locale: string;
};

export function LessonWorkspace({ lessonId, number, title, topic, prompt, children, checks }: {
  lessonId: LessonId;
  number: string;
  title: string;
  topic: string;
  prompt: string;
  children: ReactNode;
  checks: ReactNode;
}) {
  const router = useRouter();
  const [explanation, setExplanation] = useState("");
  const [locale, setLocale] = useState("en-IN");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function askCoach() {
    setBusy(true); setError(""); setFeedback(null); setFeedbackOpen(false);
    try {
      const response = await fetch("/api/coach", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, explanation, outputLocale: locale }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message || "Coach request failed. Please retry.");
      setFeedback({ ...body, locale } as Feedback); setFeedbackOpen(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Coach request failed. Please retry.");
    } finally { setBusy(false); }
  }

  return <>
    <Header lab />
    <main className="container bench">
      <div className="bench-title">
        <div><p className="context">Lab {number} / {topic}</p><h1>{title}</h1></div>
        <Link className="all-labs-link" href="/labs">All labs ↗</Link>
      </div>
      <nav className="lesson-tabs" aria-label="Choose a lab">
        <Link href="/labs">Practice library</Link>
        {aiIds.includes(lessonId as AiId) ? <label className="category-lesson-select">AI lab <select aria-label="Choose an AI engineering lab" value={lessonId} onChange={event => router.push(`/lab/ai/${event.target.value}`)}>{aiIds.map(id => <option key={id} value={id}>{aiLabs[id].number} · {aiLabs[id].title}</option>)}</select></label> : reliabilityIds.includes(lessonId as ReliabilityId) ? <label className="category-lesson-select">Reliability lab <select aria-label="Choose a deployment and production reliability lab" value={lessonId} onChange={event => router.push(`/lab/reliability/${event.target.value}`)}>{reliabilityIds.map(id => <option key={id} value={id}>{reliabilityLabs[id].number} · {reliabilityLabs[id].title}</option>)}</select></label> : securityIds.includes(lessonId as SecurityId) ? <label className="category-lesson-select">Security lab <select aria-label="Choose a security and access control lab" value={lessonId} onChange={event => router.push(`/lab/security/${event.target.value}`)}>{securityIds.map(id => <option key={id} value={id}>{securityLabs[id].number} · {securityLabs[id].title}</option>)}</select></label> : frontendLinks.some(lab => lab.id === lessonId) ? <label className="category-lesson-select">Frontend lab <select aria-label="Choose a frontend and application state lab" value={lessonId} onChange={event => { const target = frontendLinks.find(lab => lab.id === event.target.value); if (target) router.push(target.href); }}>{frontendLinks.map(lab => <option key={lab.id} value={lab.id}>{lab.title}</option>)}</select></label> : distributedIds.includes(lessonId as DistributedId) ? <label className="category-lesson-select">Distributed systems lab <select aria-label="Choose a concurrency and distributed systems lab" value={lessonId} onChange={event => router.push(`/lab/distributed/${event.target.value}`)}>{distributedIds.map(id => <option key={id} value={id}>{distributedLabs[id].number} · {distributedLabs[id].title}</option>)}</select></label> : performanceIds.includes(lessonId as PerformanceId) ? <label className="category-lesson-select">Performance lab <select aria-label="Choose a caching and performance lab" value={lessonId} onChange={event => router.push(`/lab/performance/${event.target.value}`)}>{performanceIds.map(id => <option key={id} value={id}>{performanceLabs[id].number} · {performanceLabs[id].title}</option>)}</select></label> : apiIds.includes(lessonId as ApiId) ? <label className="category-lesson-select">API lab <select aria-label="Choose an API lab" value={lessonId} onChange={event => { router.push(`/lab/api/${event.target.value}`); }}>{apiIds.map(id => <option key={id} value={id}>{apiLabs[id].number} · {apiLabs[id].title}</option>)}</select></label> : databaseIds.includes(lessonId as DatabaseId) ? databaseIds.map(id => <Link key={id} href={`/lab/database/${id}`} aria-current={lessonId === id ? "page" : undefined}>{databaseLabs[id].number} · {databaseLabs[id].title}</Link>) : <><Link href="/lab">01 · Search race</Link>
        <Link href="/lab/stale-closures" aria-current={lessonId === "stale-closures" ? "page" : undefined}>02 · Stale closures</Link>
        <Link href="/lab/duplicate-requests" aria-current={lessonId === "duplicate-requests" ? "page" : undefined}>03 · Duplicate requests</Link></>}
      </nav>
      <p className="lesson-prompt">{prompt}</p>
      <div className="workbench">
        <section className="instrument lesson-simulation" aria-label="Interactive simulation">{children}</section>
        <aside className="notebook">
          <p className="context">Diagnosis</p><h2>Your field notes</h2>
          <p>Explain what happened and why. You can type or record your answer.</p>
          <RecordExplanation disabled={busy} onTranscript={text => setExplanation(draft => [draft, text].filter(Boolean).join("\n").slice(0, 2000))} />
          <label htmlFor="lesson-explanation">Your explanation</label>
          <Textarea id="lesson-explanation" value={explanation} maxLength={2000} onChange={event => setExplanation(event.target.value)} placeholder="I expected… but observed…" />
          <div className="coach-controls"><span>{explanation.length} / 2,000</span><label>Reply in <select value={locale} onChange={event => setLocale(event.target.value)}><option value="en-IN">English</option><option value="hi-IN">हिन्दी</option><option value="hi-Latn">Hinglish</option></select></label></div>
          <Button disabled={busy || !explanation.trim()} onClick={askCoach}>{busy && <VoiceSpinner />}{busy ? "Reviewing…" : "Ask the coach"}</Button>
          {feedback && !feedbackOpen && <Button variant="outline" onClick={() => setFeedbackOpen(true)}>View coach feedback</Button>}
          {error && <p className="error-message" role="alert">{error}</p>}
        </aside>
      </div>
      <section className="repair notebook lesson-checks"><h2>Repair and verify</h2>{checks}</section>
      {feedback && feedbackOpen && <section className="coach-feedback-panel" aria-label="Coach feedback" aria-live="polite">
        <div className="coach-feedback-heading"><div className="feedback-top"><span className="live-badge"><i /> LIVE COACH</span><span>{feedback.model} · {(feedback.latencyMs / 1000).toFixed(1)}s</span></div><button className="coach-feedback-close" onClick={() => setFeedbackOpen(false)} aria-label="Close coach feedback">×</button></div>
        <p className="feedback-text">{feedback.feedback}</p>
        <div className="concept-list">{feedback.concepts.map(item => <div className="concept" key={item.id}><span>{item.id}</span><b className={`status-${item.status}`}>{item.status}</b>{item.evidence && <q>{item.evidence}</q>}</div>)}</div>
        <div className="question"><b>THINK ABOUT THIS</b><SpokenHint key={feedback.nextQuestion + feedback.locale} text={feedback.nextQuestion} locale={feedback.locale} /></div>
      </section>}
    </main>
  </>;
}
