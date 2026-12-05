import { COUNTRY_BY_TIMEZONE } from "./timezones";

export type Device = "mobile" | "tablet" | "desktop";

const TABLET_MIN_WIDTH = 768;
const DESKTOP_MIN_WIDTH = 1024;

/**
 * Turns a screen width into a coarse device type.
 * The exact width is never kept.
 */
export const getDevice = (width: number): Device => {
  if (width < TABLET_MIN_WIDTH) {
    return "mobile";
  }

  if (width < DESKTOP_MIN_WIDTH) {
    return "tablet";
  }

  return "desktop";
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

/**
 * Turns a timezone into a country code, like "IT".
 * Returns null when the timezone has no country, like "UTC".
 */
export const getCountry = (timezone: string): string | null => {
  return COUNTRY_BY_TIMEZONE[timezone] ?? null;
};
