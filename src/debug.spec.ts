import type { Window as HappyDOMWindow } from "happy-dom";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { DatapadEvent } from "./datapad";
import { debug, getTrackingWarnings } from "./debug";

const { happyDOM } = window as unknown as HappyDOMWindow;

const event: DatapadEvent = {
  name: "signup",
  data: { plan: "pro" },
  path: "/pricing",
  referrer: null,
  device: "desktop",
  timezone: "Europe/Rome",
  timestamp: "2026-01-01T10:00:00.000Z",
};

/**
 * Silences the console methods used by debug, so tests stay quiet.
 */
const spyOnConsole = () => {
  return {
    group: vi.spyOn(console, "groupCollapsed").mockImplementation(() => {}),
    log: vi.spyOn(console, "log").mockImplementation(() => {}),
    warn: vi.spyOn(console, "warn").mockImplementation(() => {}),
    groupEnd: vi.spyOn(console, "groupEnd").mockImplementation(() => {}),
  };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("getTrackingWarnings", () => {
  it("should be empty when nothing stops tracking", () => {
    expect(getTrackingWarnings({}, "example.com")).toEqual([]);
  });

  it("should warn when the browser opts out", () => {
    const warnings = getTrackingWarnings(
      { globalPrivacyControl: true },
      "example.com",
    );

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("Global Privacy Control");
  });

  it("should warn on localhost", () => {
    const warnings = getTrackingWarnings({}, "localhost");

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("trackLocalhost");
  });
});

describe("debug", () => {
  it("should show the event in the console", async () => {
    const { group, log } = spyOnConsole();

    await debug()(event);

    expect(group).toHaveBeenCalledWith("[datapad] signup /pricing");
    expect(log).toHaveBeenCalledWith(event);
  });

  it("should call the wrapped handler with the event", async () => {
    spyOnConsole();
    const onEvent = vi.fn();

    await debug(onEvent)(event);

    expect(onEvent).toHaveBeenCalledWith(event);
  });

  it("should show how long the handler took", async () => {
    const { log } = spyOnConsole();

    await debug(() => {})(event);

    expect(log).toHaveBeenCalledWith(
      expect.stringMatching(/^\[datapad\] signup handled in \d+ ms$/),
    );
  });

  it("should let handler errors reach datapad", async () => {
    spyOnConsole();
    const error = new Error("offline");

    await expect(
      debug(() => {
        throw error;
      })(event),
    ).rejects.toBe(error);
  });

  it("should warn when tracking is disabled on localhost", () => {
    happyDOM.setURL("http://localhost:5173/");
    const { warn } = spyOnConsole();

    debug();

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("trackLocalhost"),
    );
  });
});
