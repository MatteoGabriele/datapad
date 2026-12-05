import type { DatapadEvent, EventHandler } from "../datapad";

export type SupabaseClientLike = {
  from: (table: string) => {
    insert: (row: DatapadEvent) => PromiseLike<{ error: unknown }>;
  };
};

export type SupabaseAdapterOptions = {
  table?: string;
};

const DEFAULT_TABLE = "events";

/**
 * Creates an event handler that saves each event as a row in a Supabase table.
 * Supabase does not throw when an insert fails, so this handler throws the error.
 * Then datapad can show it as a warning.
 */
export const supabaseAdapter = (
  client: SupabaseClientLike,
  options: SupabaseAdapterOptions = {},
): EventHandler => {
  const table = options.table ?? DEFAULT_TABLE;

  return async (event) => {
    const { error } = await client.from(table).insert(event);

    if (error) {
      throw error;
    }
  };
};
