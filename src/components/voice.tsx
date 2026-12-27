"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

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
    {state === "recording" ? <Button variant="outline" onClick={() => active.current?.recorder.stop()}>Stop and transcribe</Button>
      : <Button variant="outline" disabled={disabled || state !== "idle"} onClick={start}>
        {state === "opening" ? "Opening microphone…" : state === "transcribing" ? "Transcribing…" : "Record explanation"}
      </Button>}
    <small>Up to 25 seconds. Recording is sent to Sarvam for transcription and added below for review.</small>
    <p role="status">{notice}</p>
  </div>;
}

export function SpokenHint({ text, locale }: { text: string; locale: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function prepare() {
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/speak", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, locale }), signal: controller.signal,
      });
      if (!response.ok) throw new Error((await response.json()).error?.message);
      const audio = await response.blob();
      if (!controller.signal.aborted) setUrl(URL.createObjectURL(audio));
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error && error.message ? error.message : "Audio unavailable.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return <div className="voice-control">
    {url ? <audio controls src={url} aria-label="Spoken coaching hint" />
      : <Button variant="outline" disabled={busy} onClick={prepare}>{busy ? "Preparing audio…" : "Listen to hint"}</Button>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
