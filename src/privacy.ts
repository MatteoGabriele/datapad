export type PrivacySignals = {
  doNotTrack?: string | null;
  globalPrivacyControl?: boolean;
};

const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1", "[::1]"];

/**
 * Tells if the browser asks not to be tracked,
 * with Global Privacy Control or Do Not Track.
 */
export const hasOptedOut = (signals: PrivacySignals): boolean => {
  return signals.globalPrivacyControl === true || signals.doNotTrack === "1";
};

/**
 * Tells if the hostname belongs to a local development server.
 */
export const isLocalhost = (hostname: string): boolean => {
  return LOCAL_HOSTNAMES.includes(hostname) || hostname.endsWith(".localhost");
};
