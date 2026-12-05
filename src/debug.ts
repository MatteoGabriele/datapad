import type { DatapadEvent, EventHandler } from "./datapad";
import { hasOptedOut, isLocalhost, type PrivacySignals } from "./privacy";

const PREFIX = "[datapad]";

/**
 * Lists the reasons why datapad may not track in this browser.
 * Returns an empty list when nothing stops tracking.
 */
export const getTrackingWarnings = (
  signals: PrivacySignals,
  hostname: string,
): string[] => {
  const warnings: string[] = [];

  if (hasOptedOut(signals)) {
    warnings.push(
      "This browser sends Global Privacy Control or Do Not Track, so nothing will be tracked.",
    );
  }

  if (isLocalhost(hostname)) {
    warnings.push(
      "This is localhost: pass { trackLocalhost: true } to datapad, or nothing will be tracked.",
    );
  }

  return warnings;
};

/**
 * Shows an event in the console, in a group that opens on click.
 */
const logEvent = (event: DatapadEvent): void => {
  console.groupCollapsed(`${PREFIX} ${event.name} ${event.path}`);
  console.log(event);
  console.groupEnd();
};

/**
 * Wraps an event handler to show every event in the console.
 * It also shows how long the handler took.
 * Without a handler, it only shows the events.
 * Use it only during development.
 */
export const debug = (onEvent?: EventHandler): EventHandler => {
  if (typeof window !== "undefined") {
    const warnings = getTrackingWarnings(navigator, location.hostname);

    for (const warning of warnings) {
      console.warn(`${PREFIX} ${warning}`);
    }
  }

  return async (event) => {
    logEvent(event);

    if (!onEvent) {
      return;
    }

    const start = performance.now();
    await onEvent(event);
    const duration = Math.round(performance.now() - start);

    console.log(`${PREFIX} ${event.name} handled in ${duration} ms`);
  };
};
