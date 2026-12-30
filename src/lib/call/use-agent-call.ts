"use client";

import type { LocalAudioTrack, Room } from "livekit-client";
import { useCallback, useEffect, useRef, useState } from "react";

import type { CallError, CallSession, CallState } from "./types";

class CallFailure extends Error {
  constructor(readonly reason: CallError) {
    super(reason);
  }
}

async function requestSession(localIntro: boolean): Promise<CallSession> {
  const code = new URLSearchParams(window.location.search).get("for");
  const query = code === null ? "" : `?${new URLSearchParams({ for: code })}`;
  const response = await fetch(`/api/call-session${query}`, {
    method: "POST",
    headers: localIntro ? { "X-Wyatt-Intro": "local" } : {},
  });
  if (response.status === 429) throw new CallFailure("busy");
  if (!response.ok) throw new CallFailure("failed");
  return (await response.json()) as CallSession;
}

/**
 * Runs one browser call with the voice agent over WebRTC. The call library is
 * loaded on the first call, and the microphone is asked for before a session
 * is created, so nothing is billed when a visitor says no.
 */
export function useAgentCall(maxSeconds: number) {
  const [state, setState] = useState<CallState>({ status: "ready" });
  const [seconds, setSeconds] = useState(0);
  const room = useRef<Room | null>(null);
  const greeting = useRef<HTMLAudioElement | null>(null);
  const microphone = useRef<LocalAudioTrack | null>(null);
  const sessionLimit = useRef(maxSeconds);
  const audioElements = useRef<HTMLMediaElement[]>([]);
  /** Goes up on every start and stop, so a late step of an old call is dropped. */
  const attempt = useRef(0);

  const release = useCallback(() => {
    attempt.current += 1;
    greeting.current?.pause();
    greeting.current = null;
    const current = room.current;
    room.current = null;
    microphone.current?.stop();
    microphone.current = null;
    audioElements.current.forEach((element) => {
      element.pause();
      element.remove();
    });
    audioElements.current = [];
    void current?.disconnect();
  }, []);

  const end = useCallback(() => {
    release();
    setState({ status: "ended" });
  }, [release]);

  const start = useCallback(async (intro: HTMLAudioElement | null) => {
    release();
    const id = attempt.current;
    const stale = () => attempt.current !== id;
    setSeconds(0);
    setState({ status: "connecting" });

    try {
      // Start from the user gesture while the microphone and session are prepared.
      greeting.current = intro;
      if (intro) intro.currentTime = 0;
      const finished = new Promise<boolean>((resolve) => {
        if (!intro) return resolve(false);
        intro.onended = () => resolve(true);
        intro.onpause = () => resolve(intro.ended);
        intro.onerror = () => resolve(false);
      });
      const started = intro?.play().then(() => true, () => false);
      const { Room, RoomEvent, Track, createLocalAudioTrack } = await import("livekit-client");
      if (stale()) return;

      let track: LocalAudioTrack;
      try {
        track = await createLocalAudioTrack({
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        });
      } catch {
        throw new CallFailure("mic");
      }
      if (stale()) return track.stop();
      microphone.current = track;

      const localIntro = await started ?? false;
      if (stale()) return;
      const session = await requestSession(localIntro);
      if (stale()) return;
      if (localIntro && !(await finished)) throw new CallFailure("failed");
      if (stale()) return;
      sessionLimit.current = session.maxSeconds ?? maxSeconds;

      const next = new Room();
      room.current = next;

      next.on(RoomEvent.TrackSubscribed, (remote) => {
        if (remote.kind !== Track.Kind.Audio) return;
        const element = remote.attach();
        audioElements.current.push(element);
        document.body.append(element);
      });
      next.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        const agentSpeaking = speakers.some((speaker) => !speaker.isLocal);
        setState((previous) =>
          previous.status === "live" ? { ...previous, agentSpeaking } : previous,
        );
      });
      // The agent hanging up arrives as the agent leaving or the room closing.
      const finish = () => {
        if (!stale()) end();
      };
      next.on(RoomEvent.ParticipantDisconnected, () => {
        if (next.remoteParticipants.size === 0) finish();
      });
      next.on(RoomEvent.Disconnected, finish);

      await next.connect(session.url, session.token);
      if (stale()) return void next.disconnect();
      await Promise.all([
        next.localParticipant.publishTrack(track),
        next.startAudio().catch(() => undefined),
      ]);
      if (stale()) return;
      setState({ status: "live", agentSpeaking: false, muted: false });
    } catch (error) {
      if (stale()) return;
      release();
      setState({
        status: "error",
        reason: error instanceof CallFailure ? error.reason : "failed",
      });
    }
  }, [end, maxSeconds, release]);

  const toggleMute = useCallback(async () => {
    const track = microphone.current;
    if (!track) return;
    const muted = !track.isMuted;
    await (muted ? track.mute() : track.unmute());
    setState((previous) => (previous.status === "live" ? { ...previous, muted } : previous));
  }, []);

  const live = state.status === "live";
  useEffect(() => {
    if (!live) return;
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setSeconds(elapsed);
      if (elapsed >= sessionLimit.current) end();
    }, 500);
    return () => window.clearInterval(timer);
  }, [live, end]);

  useEffect(() => release, [release]);

  return { state, seconds, start, end, toggleMute };
}
