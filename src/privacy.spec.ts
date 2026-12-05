import { describe, expect, it } from "vite-plus/test";
import { hasOptedOut, isLocalhost } from "./privacy";

describe("hasOptedOut", () => {
  it("should be true with Global Privacy Control", () => {
    expect(hasOptedOut({ globalPrivacyControl: true })).toBe(true);
  });

  it("should be true with Do Not Track", () => {
    expect(hasOptedOut({ doNotTrack: "1" })).toBe(true);
  });

  it("should be false without any signal", () => {
    expect(hasOptedOut({ doNotTrack: null })).toBe(false);
    expect(hasOptedOut({ doNotTrack: "0", globalPrivacyControl: false })).toBe(
      false,
    );
  });
});

describe("isLocalhost", () => {
  it("should be true for local hostnames", () => {
    expect(isLocalhost("localhost")).toBe(true);
    expect(isLocalhost("127.0.0.1")).toBe(true);
    expect(isLocalhost("[::1]")).toBe(true);
    expect(isLocalhost("my-app.localhost")).toBe(true);
  });

  it("should be false for public hostnames", () => {
    expect(isLocalhost("example.com")).toBe(false);
    expect(isLocalhost("localhost.example.com")).toBe(false);
  });
});
