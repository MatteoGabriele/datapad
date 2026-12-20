export type Device = "mobile" | "tablet" | "desktop";

export type DeviceSignals = {
  hasTouchAsMainInput: boolean;
  screenWidth: number;
  screenHeight: number;
};

const TABLET_MIN_SCREEN_SIZE = 600;

/**
 * Turns the main input type and the screen size into a coarse device type.
 * A device with a mouse or trackpad as main input is always a desktop.
 * The shortest side of the screen is used, so rotation does not matter.
 */
export const getDevice = (signals: DeviceSignals): Device => {
  if (!signals.hasTouchAsMainInput) {
    return "desktop";
  }

  const shortestSide = Math.min(signals.screenWidth, signals.screenHeight);

  if (shortestSide < TABLET_MIN_SCREEN_SIZE) {
    return "mobile";
  }

  return "tablet";
};

/**
 * Reads the device signals from the browser.
 * It uses the screen size, not the window size,
 * so a small window on a computer is still a desktop.
 */
export const getDeviceSignals = (): DeviceSignals => {
  return {
    hasTouchAsMainInput: window.matchMedia("(pointer: coarse)").matches,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
  };
};

/**
 * Keeps only the hostname of the page the visitor came from.
 * Returns null when there is no referrer or it is the same site.
 */
export const getReferrer = (
  referrer: string,
  currentHostname: string,
): string | null => {
  if (!URL.canParse(referrer)) {
    return null;
  }

  const { hostname } = new URL(referrer);

  if (hostname === currentHostname) {
    return null;
  }

  return hostname;
};

/**
 * Returns the timezone of the browser, like "Europe/Rome".
 */
export const getTimezone = (): string => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};
