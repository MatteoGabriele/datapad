import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { getCountry, getDevice, getReferrer, getTimezone } from "./context";

describe("getDevice", () => {
  it("should group screen widths into device types", () => {
    expect(getDevice(375)).toBe("mobile");
    expect(getDevice(768)).toBe("tablet");
    expect(getDevice(1023)).toBe("tablet");
    expect(getDevice(1024)).toBe("desktop");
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

describe("getCountry", () => {
  it("should return the country code of a timezone", () => {
    expect(getCountry("Europe/Rome")).toBe("IT");
    expect(getCountry("America/New_York")).toBe("US");
  });

  it("should know old timezone names used by browsers", () => {
    expect(getCountry("Asia/Calcutta")).toBe("IN");
    expect(getCountry("Europe/Kiev")).toBe("UA");
  });

  it("should be null for timezones without a country", () => {
    expect(getCountry("UTC")).toBeNull();
    expect(getCountry("Not/A_Timezone")).toBeNull();
  });
});
