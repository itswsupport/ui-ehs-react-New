"use client";

import { useEffect, useRef } from "react";

/** What counts as "the user is still here". */
const ACTIVITY_EVENTS = ["mousedown", "mousemove", "keydown", "wheel", "touchstart", "scroll", "click"];

/**
 * Calls `onIdle` once the user has gone `timeoutMs` without interacting. Every
 * interaction moves the deadline forward again, so the clock restarts from 0.
 *
 * Ported from TMS (uitms/src/hooks/useIdleTimeout.js). Two points kept from there:
 * - A stored time checked every second, not one long setTimeout: browsers slow timers in
 *   background tabs and stop them while the PC sleeps, which would make the session
 *   last far longer than 30 minutes.
 * - The time is stored (sessionStorage here, where EHS keeps its login), so a page
 *   reload does not reset the clock.
 */
export function useIdleTimeout({ enabled, timeoutMs, storageKey, onIdle, checkIntervalMs = 1000, writeThrottleMs = 1000 }) {
  const onIdleRef = useRef(onIdle);
  // This tab's real last interaction; the stored copy is written at most once a second.
  const lastActivityRef = useRef(0);

  useEffect(() => {
    onIdleRef.current = onIdle;
  });

  useEffect(() => {
    if (!enabled) return;

    let fired = false;
    let lastWrite = 0;

    const stamp = (force = false) => {
      const now = Date.now();
      lastActivityRef.current = now;
      if (!force && now - lastWrite < writeThrottleMs) return;
      lastWrite = now;
      sessionStorage.setItem(storageKey, String(now));
    };

    const check = () => {
      if (fired) return;
      const stored = Number(sessionStorage.getItem(storageKey));
      // No time stored yet (fresh sign-in): start the clock now.
      if (!stored) {
        stamp(true);
        return;
      }
      const last = Math.max(stored, lastActivityRef.current);
      if (Date.now() - last >= timeoutMs) {
        fired = true;
        onIdleRef.current?.();
      }
    };

    // The tab may have been asleep for longer than the timeout: test straight away.
    check();

    const onActivity = () => stamp();
    ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, onActivity, { passive: true }));
    document.addEventListener("visibilitychange", check);
    const interval = setInterval(check, checkIntervalMs);

    return () => {
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, onActivity));
      document.removeEventListener("visibilitychange", check);
      clearInterval(interval);
    };
  }, [enabled, timeoutMs, storageKey, checkIntervalMs, writeThrottleMs]);
}
