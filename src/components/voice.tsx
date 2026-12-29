"use client";

import { useEffect, useRef, useState } from "react";
import { activeSpeechWord, type SpeechWord } from "@/lib/speech";
import { Button } from "@/components/ui/button";

export function VoiceSpinner() {
  return <span className="voice-spinner" aria-hidden="true" />;
}

export function RecordExplanation({ onTranscript, disabled }: {
  onTranscript: (transcript: string) => void;
  disabled: boolean;
}) {
  const [state, setState] = useState<"idle" | "opening" | "recording" | "transcribing">("idle");
  const [notice, setNotice] = useState("");
  const active = useRef<{ recorder: MediaRecorder; stream: MediaStream; timer: ReturnType<typeof setTimeout> } | null>(null);
  const mounted = useRef(false);
  const upload = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      upload.current?.abort();
      const session = active.current;
      if (!session) return;
      clearTimeout(session.timer);
      session.recorder.onstop = null;
      session.stream.getTracks().forEach(track => track.stop());
      active.current = null;
    };
  }, []);

  async function start() {
    setNotice("");
    setState("opening");
    let stream: MediaStream | undefined;
    try {
      const mimeType = ["audio/webm", "audio/mp4", "audio/ogg"]
        .find(type => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type));
      if (!mimeType || !navigator.mediaDevices) throw new Error("Recording unavailable");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const recordingStream = stream;
      const recorder = new MediaRecorder(recordingStream, { mimeType });
      const chunks: Blob[] = [];
      const release = () => {
        clearTimeout(active.current?.timer);
        recordingStream.getTracks().forEach(track => track.stop());
        active.current = null;
      };
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => {
        recorder.onstop = null;
        release();
        setState("idle");
        setNotice("Recording stopped unexpectedly. Try again or type your explanation.");
      };
      recorder.onstop = async () => {
        release();
        if (!mounted.current) return;
        const controller = new AbortController();
        upload.current = controller;
        setState("transcribing");
        try {
          const response = await fetch("/api/transcribe", {
            method: "POST", body: new Blob(chunks, { type: mimeType }), signal: controller.signal,
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error?.message);
          onTranscript(data.transcript);
          setNotice("Transcript added by Saaras. Review it before asking the coach.");
        } catch (error) {
          if (mounted.current) setNotice(error instanceof Error && error.message
            ? error.message : "Transcription failed. You can still type your explanation.");
        } finally {
          upload.current = null;
          if (mounted.current) setState("idle");
        }
      };
      recorder.start();
      active.current = { recorder, stream: recordingStream, timer: setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 25_000) };
      setState("recording");
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      if (mounted.current) {
        setState("idle");
        setNotice("Microphone unavailable. Check browser permissions or type your explanation.");
      }
    }
  }

  return <div className="voice-control">
    {state === "recording" ? <Button variant="outline" className="record-active" onClick={() => active.current?.recorder.stop()}><span className="record-dot" aria-hidden="true" />Stop and transcribe</Button>
      : <Button variant="outline" disabled={disabled || state !== "idle"} onClick={start}>
        {state !== "idle" && <VoiceSpinner />}{state === "opening" ? "Opening microphone…" : state === "transcribing" ? "Transcribing…" : "Record explanation"}
      </Button>}
    <small>Up to 25 seconds. Recording is sent to Sarvam for transcription and added below for review.</small>
    <p role="status">{notice}</p>
  </div>;
}

const clock = (time: number) => `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}`;

export function SpokenHint({ text, locale }: { text: string; locale: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [words, setWords] = useState<SpeechWord[]>([]);
  const [transcript, setTranscript] = useState(text);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const player = useRef<HTMLAudioElement | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => {
    if (!playing) return;
    let frame: number;
    const tick = () => { setTime(player.current?.currentTime ?? 0); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  async function prepare() {
    const controller = new AbortController();
    request.current = controller;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/speak", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, locale }), signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message);
      if (typeof data.audio !== "string" || !data.audio) throw new Error("Audio unavailable.");
      const bytes = Uint8Array.from(atob(data.audio), character => character.charCodeAt(0));
      if (!controller.signal.aborted) {
        setWords(data.words ?? []); setTranscript(data.transcript || text);
        setUrl(URL.createObjectURL(new Blob([bytes], { type: "audio/wav" })));
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error && error.message ? error.message : "Audio unavailable.");
    } finally { if (!controller.signal.aborted) setBusy(false); }
  }
  async function toggle() {
    if (!player.current) return;
    if (playing) player.current.pause();
    else try { await player.current.play(); } catch { setError("Playback could not start. Try again."); }
  }
  const active = activeSpeechWord(words, time);
  const timed = words.some(word => word.start !== null && word.end !== null);
  return <div className="hint-player" aria-label="Spoken coaching hint" aria-busy={busy}>
    <div className="hint-player-heading"><span className="context">VOICE NOTE</span><span>{locale === "hi-Latn" ? "Hinglish" : locale === "hi-IN" ? "हिन्दी" : "English"}</span></div>
    <p className="hint-transcript" lang={locale === "hi-Latn" ? "hi-Latn" : locale === "hi-IN" ? "hi" : "en"}>
      {url && words.length ? words.map((word, index) => <span key={index} className={index === active ? "spoken-word current" : "spoken-word"}>{word.text}{" "}</span>) : transcript}
    </p>
    {url ? <>
      <audio ref={player} src={url} onLoadedMetadata={() => setDuration(Number.isFinite(player.current?.duration) ? player.current!.duration : 0)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setTime(player.current?.duration ?? 0); }} onTimeUpdate={() => setTime(player.current?.currentTime ?? 0)} onError={() => setError("Audio could not load. Prepare a new hint by reopening feedback.")} />
      <div className="hint-transport">
        <button type="button" className="hint-play" aria-label={playing ? "Pause hint" : "Play hint"} onClick={toggle}>{playing ? "Ⅱ" : "▶"}</button>
        <div className="hint-seek"><label className="sr-only" htmlFor={`hint-seek-${locale}`}>Seek hint audio</label><input id={`hint-seek-${locale}`} type="range" min="0" max={duration || 1} step="0.01" value={Math.min(time, duration || 1)} disabled={!duration} onChange={event => { if (player.current) { player.current.currentTime = Number(event.target.value); setTime(Number(event.target.value)); } }} /><div className="hint-times"><span>{clock(time)}</span><span>{clock(duration)}</span></div></div>
        <select aria-label="Playback speed" defaultValue="1" onChange={event => { if (player.current) player.current.playbackRate = Number(event.target.value); }}><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select>
      </div>
      <small>{timed ? "Follow the highlighted words as you listen." : "Audio ready. Word timing is unavailable for this hint."}</small>
    </> : <><Button variant="outline" disabled={busy} onClick={prepare}>{busy && <VoiceSpinner />}{busy ? "Preparing voice & transcript…" : "Prepare spoken hint"}</Button><small role="status">{busy ? "Generating speech and aligning the transcript. This may take a moment." : "Read first, then listen at your pace."}</small></>}
    {error && <p className="error-message" role="alert">{error}</p>}
  </div>;
}
