/* ============================================================================
 * useHomeTopic / useFedEnvelope — the live feed of one home section
 * ----------------------------------------------------------------------------
 * `useHomeTopic` listens to one live topic of the home data source while
 * `live` is on, and stops when the island unmounts. The data source decides
 * the cadence and stops by itself on a hidden tab; this hook adds no timer.
 * The data module is loaded on demand, so a page rendered with the feed off
 * never downloads it and never changes after first paint.
 *
 * `useFedEnvelope` holds the envelope a section shows: it starts from the one
 * the server sent and takes a fresh one from the server (a retry, a refresh)
 * whenever that prop changes, dropping what the feed had added to the old one.
 * ==========================================================================*/

"use client";

import { useEffect, useEffectEvent, useState, type Dispatch, type SetStateAction } from "react";
import type { HomeTopic, HomeTopicMap } from "@/lib/home";

export function useHomeTopic<K extends HomeTopic>(
  live: boolean,
  topic: K,
  onEvent: (event: HomeTopicMap[K]) => void,
): void {
  const deliver = useEffectEvent(onEvent);

  useEffect(() => {
    if (!live) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void import("@/lib/home/data").then(({ createHomeDataSource }) => {
      if (cancelled) return;
      stop = createHomeDataSource({ live: true }).subscribe(topic, (event) => deliver(event));
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [live, topic]);
}

export function useFedEnvelope<T>(fromServer: T): [T, Dispatch<SetStateAction<T>>] {
  const [held, setHeld] = useState(fromServer);
  const [source, setSource] = useState(fromServer);
  if (source !== fromServer) {
    setSource(fromServer);
    setHeld(fromServer);
  }
  return [held, setHeld];
}
