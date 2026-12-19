"use client";

import { useSyncExternalStore } from "react";
import { Button } from "./Button";

export const SOUNDS_STORAGE_KEY = "layering_sounds";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readEnabled() {
  return window.localStorage.getItem(SOUNDS_STORAGE_KEY) !== "off";
}

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function SoundsControl() {
  const enabled = useSyncExternalStore(subscribe, readEnabled, () => true);

  function toggle() {
    const next = !enabled;
    window.localStorage.setItem(SOUNDS_STORAGE_KEY, next ? "on" : "off");
    emit();
  }

  return (
    <Button variant="quiet" aria-pressed={enabled} onClick={toggle}>
      Sounds
    </Button>
  );
}
