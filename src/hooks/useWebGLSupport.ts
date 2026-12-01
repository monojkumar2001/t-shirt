"use client";

import { useSyncExternalStore } from "react";

export type WebGLSupportState = "checking" | "supported" | "unsupported";

let cachedClientState: Exclude<WebGLSupportState, "checking"> | null = null;

function detectWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function subscribe() {
  // Capability does not change during the page lifetime.
  return () => {};
}

function getClientSnapshot(): WebGLSupportState {
  if (cachedClientState === null) {
    cachedClientState = detectWebGL() ? "supported" : "unsupported";
  }
  return cachedClientState;
}

function getServerSnapshot(): WebGLSupportState {
  return "checking";
}

export function useWebGLSupport() {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
