import { describe, expect, it, vi } from "vite-plus/test";
import type { DatapadEvent } from "../datapad";
import { supabaseAdapter } from "./supabase";

const event: DatapadEvent = {
  name: "signup",
  data: { plan: "pro" },
  path: "/pricing",
  referrer: null,
  device: "desktop",
  timezone: "Europe/Rome",
  country: "IT",
  timestamp: "2026-01-01T10:00:00.000Z",
};

const createFakeClient = (error: unknown = null) => {
  const insert = vi.fn(async () => {
    return { error };
  });
  const from = vi.fn(() => {
    return { insert };
  });

  return { client: { from }, from, insert };
};

describe("supabaseAdapter", () => {
  it("should insert the event in the events table", async () => {
    const { client, from, insert } = createFakeClient();

    await supabaseAdapter(client)(event);

    expect(from).toHaveBeenCalledWith("events");
    expect(insert).toHaveBeenCalledWith(event);
  });

  it("should insert the event in a custom table", async () => {
    const { client, from } = createFakeClient();

    await supabaseAdapter(client, { table: "analytics" })(event);

    expect(from).toHaveBeenCalledWith("analytics");
  });

  it("should throw when Supabase returns an error", async () => {
    const error = { message: "permission denied" };
    const { client } = createFakeClient(error);

    await expect(supabaseAdapter(client)(event)).rejects.toBe(error);
  });
});
