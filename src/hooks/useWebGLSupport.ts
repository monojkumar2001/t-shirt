"use client";

import { useEffect, useState } from "react";

export type WebGLSupportState = "checking" | "supported" | "unsupported";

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

export function useWebGLSupport() {
  const [state, setState] = useState<WebGLSupportState>("checking");

  useEffect(() => {
    setState(detectWebGL() ? "supported" : "unsupported");
  }, []);

  return state;
}
