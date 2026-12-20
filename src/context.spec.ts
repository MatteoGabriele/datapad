import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { getDevice, getReferrer, getTimezone } from "./context";

describe("getDevice", () => {
  it("should be desktop when touch is not the main input", () => {
    expect(
      getDevice({
        hasTouchAsMainInput: false,
        screenWidth: 800,
        screenHeight: 600,
      }),
    ).toBe("desktop");
  });

  it("should be mobile on a small touch screen, also when rotated", () => {
    expect(
      getDevice({
        hasTouchAsMainInput: true,
        screenWidth: 390,
        screenHeight: 844,
      }),
    ).toBe("mobile");
    expect(
      getDevice({
        hasTouchAsMainInput: true,
        screenWidth: 844,
        screenHeight: 390,
      }),
    ).toBe("mobile");
  });

  it("should be tablet on a large touch screen", () => {
    expect(
      getDevice({
        hasTouchAsMainInput: true,
        screenWidth: 1366,
        screenHeight: 1024,
      }),
    ).toBe("tablet");
  });
});

describe("getReferrer", () => {
  it("should keep only the hostname", () => {
    expect(
      getReferrer("https://news.ycombinator.com/item?id=1", "example.com"),
    ).toBe("news.ycombinator.com");
  });

  it("should be null for the same site", () => {
    expect(getReferrer("https://example.com/blog", "example.com")).toBeNull();
  });

  it("should be null when there is no referrer", () => {
    expect(getReferrer("", "example.com")).toBeNull();
  });
});

describe("getTimezone", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("should return the browser timezone", () => {
    vi.stubEnv("TZ", "Asia/Tokyo");

    expect(getTimezone()).toBe("Asia/Tokyo");
  });
});
