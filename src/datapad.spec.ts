import type { Window as HappyDOMWindow } from "happy-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vite-plus/test";
import { datapad, type Datapad, type DatapadEvent } from "./datapad";

const { happyDOM } = window as unknown as HappyDOMWindow;

const getEventNames = (onEvent: ReturnType<typeof vi.fn>): string[] => {
  return onEvent.mock.calls.map(([event]) => {
    return (event as DatapadEvent).name;
  });
};

/**
 * Starts datapad and stops it when the test ends,
 * so it does not keep watching the page in the next tests.
 */
const startDatapad = (...args: Parameters<typeof datapad>): Datapad => {
  const analytics = datapad(...args);

  onTestFinished(() => {
    analytics.stop();
  });

  return analytics;
};

describe("datapad", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime("2026-01-01T10:00:00Z");
    happyDOM.setURL("https://example.com/");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("should pass the event with its page context to the event handler", () => {
    happyDOM.setURL("https://example.com/pricing?coupon=secret#plans");
    vi.spyOn(document, "referrer", "get").mockReturnValue(
      "https://www.google.com/search?q=datapad",
    );
    vi.stubGlobal("matchMedia", () => {
      return { matches: true };
    });
    vi.stubGlobal("screen", { width: 390, height: 844 });
    vi.stubEnv("TZ", "America/New_York");
    const onEvent = vi.fn();
    const analytics = startDatapad(onEvent, { pageviews: false });

    analytics.track("signup", { plan: "pro" });

    expect(onEvent).toHaveBeenCalledWith({
      name: "signup",
      data: { plan: "pro" },
      path: "/pricing",
      referrer: "www.google.com",
      device: "mobile",
      timezone: "America/New_York",
      timestamp: "2026-01-01T10:00:00.000Z",
    });
  });

  it("should be desktop in a small window on a computer", () => {
    vi.stubGlobal("matchMedia", () => {
      return { matches: false };
    });
    vi.stubGlobal("innerWidth", 800);
    const onEvent = vi.fn();
    const analytics = startDatapad(onEvent, { pageviews: false });

    analytics.track("signup");

    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ device: "desktop" }),
    );
  });

  it("should default data to an empty object", () => {
    const onEvent = vi.fn();
    const analytics = startDatapad(onEvent, { pageviews: false });

    analytics.track("signup");

    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ data: {} }));
  });

  it("should track a pageview on start", () => {
    happyDOM.setURL("https://example.com/blog");
    const onEvent = vi.fn();

    startDatapad(onEvent);

    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ name: "pageview", path: "/blog" }),
    );
  });

  it("should track a pageview on every new page", () => {
    const onEvent = vi.fn();
    startDatapad(onEvent);

    history.pushState({}, "", "/pricing");
    history.pushState({}, "", "/pricing?plan=pro");
    history.replaceState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));

    expect(getEventNames(onEvent)).toEqual([
      "pageview",
      "pageview",
      "pageview",
    ]);
  });

  it("should not track pageviews when pageviews is false", () => {
    const onEvent = vi.fn();

    startDatapad(onEvent, { pageviews: false });
    history.pushState({}, "", "/pricing");

    expect(onEvent).not.toHaveBeenCalled();
  });

  it("should stop all tracking after stop", () => {
    const onEvent = vi.fn();
    const analytics = startDatapad(onEvent);

    analytics.stop();
    history.pushState({}, "", "/pricing");
    analytics.track("signup");

    expect(getEventNames(onEvent)).toEqual(["pageview"]);
  });

  it("should not track when the browser asks not to be tracked", () => {
    vi.spyOn(navigator, "doNotTrack", "get").mockReturnValue("1");
    const onEvent = vi.fn();
    const analytics = startDatapad(onEvent);

    analytics.track("signup");

    expect(onEvent).not.toHaveBeenCalled();
  });

  it("should not track on localhost by default", () => {
    happyDOM.setURL("http://localhost:5173/");
    const onEvent = vi.fn();
    const analytics = startDatapad(onEvent);

    analytics.track("signup");

    expect(onEvent).not.toHaveBeenCalled();
  });

  it("should track on localhost when trackLocalhost is true", () => {
    happyDOM.setURL("http://localhost:5173/");
    const onEvent = vi.fn();
    const analytics = startDatapad(onEvent, { trackLocalhost: true });

    analytics.track("signup");

    expect(getEventNames(onEvent)).toEqual(["pageview", "signup"]);
  });

  it("should not track on the server", () => {
    vi.stubGlobal("window", undefined);
    const onEvent = vi.fn();
    const analytics = startDatapad(onEvent);

    analytics.track("signup");

    expect(onEvent).not.toHaveBeenCalled();
  });

  it("should warn and not throw when the event handler throws", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onEvent = () => {
      throw new Error("storage is down");
    };
    const analytics = startDatapad(onEvent, { pageviews: false });

    expect(() => {
      analytics.track("signup");
    }).not.toThrow();

    return vi.waitFor(() => {
      expect(warn).toHaveBeenCalledOnce();
    });
  });

  it("should warn when an async event handler rejects", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onEvent = async () => {
      throw new Error("network is down");
    };
    const analytics = startDatapad(onEvent, { pageviews: false });

    analytics.track("signup");

    return vi.waitFor(() => {
      expect(warn).toHaveBeenCalledOnce();
    });
  });
});
