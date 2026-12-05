import {
  getCountry,
  getDevice,
  getReferrer,
  getTimezone,
  type Device,
} from "./context";
import { watchNavigation } from "./navigation";
import { hasOptedOut, isLocalhost } from "./privacy";

export type EventData = Record<string, string | number | boolean>;

export type DatapadEvent = {
  name: string;
  data: EventData;
  path: string;
  referrer: string | null;
  device: Device;
  timezone: string;
  country: string | null;
  timestamp: string;
};

export type EventHandler = (event: DatapadEvent) => void | Promise<void>;

export type DatapadOptions = {
  pageviews?: boolean;
  trackLocalhost?: boolean;
};

export type Datapad = {
  track: (name: string, data?: EventData) => void;
  stop: () => void;
};

const PAGEVIEW = "pageview";

const disabledDatapad: Datapad = {
  track: () => {},
  stop: () => {},
};

/**
 * Tells if datapad may track in the current environment.
 * It never tracks on the server, when the browser asks not to be tracked,
 * or on localhost unless trackLocalhost is true.
 */
const canTrack = (options: DatapadOptions): boolean => {
  if (typeof window === "undefined") {
    return false;
  }

  if (hasOptedOut(navigator)) {
    return false;
  }

  return options.trackLocalhost === true || !isLocalhost(location.hostname);
};

/**
 * Runs the event handler.
 * If it fails, the error is shown as a warning and nothing is thrown.
 */
const runHandler = async (
  onEvent: EventHandler,
  event: DatapadEvent,
): Promise<void> => {
  try {
    await onEvent(event);
  } catch (error) {
    console.warn("[datapad] event handler failed:", error);
  }
};

/**
 * Creates a datapad instance.
 * It tracks page views on its own and calls onEvent with every event.
 * Call stop to stop all tracking.
 */
export const datapad = (
  onEvent: EventHandler,
  options: DatapadOptions = {},
): Datapad => {
  if (!canTrack(options)) {
    return disabledDatapad;
  }

  const referrer = getReferrer(document.referrer, location.hostname);
  const timezone = getTimezone();
  const country = getCountry(timezone);
  let lastPageviewPath: string | null = null;
  let isStopped = false;
  let stopWatching = () => {};

  const track = (name: string, data: EventData = {}): void => {
    if (isStopped) {
      return;
    }

    const event: DatapadEvent = {
      name,
      data,
      path: location.pathname,
      referrer,
      device: getDevice(window.innerWidth),
      timezone,
      country,
      timestamp: new Date().toISOString(),
    };

    void runHandler(onEvent, event);
  };

  const trackPageview = (): void => {
    if (location.pathname === lastPageviewPath) {
      return;
    }

    lastPageviewPath = location.pathname;
    track(PAGEVIEW);
  };

  if (options.pageviews !== false) {
    trackPageview();
    stopWatching = watchNavigation(trackPageview);
  }

  return {
    track,
    stop: () => {
      isStopped = true;
      stopWatching();
    },
  };
};
