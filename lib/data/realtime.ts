import type { SupabaseClient } from "@supabase/supabase-js";
import type { Generation } from "@/lib/types";
import { hydrateGeneration, type Row } from "./generations";

type GenerationEvents = {
  /** A row was inserted by any member — already hydrated with a signed URL. */
  onInsert: (gen: Generation) => void;
  /** A row's mutable fields (favorite, tags) changed. */
  onUpdate: (row: Row) => void;
  /** A row was deleted. */
  onDelete: (id: string) => void;
};

/**
 * Live-subscribe to every change on the `generations` table and fan it out to
 * the handlers. The archive is shared among members, so a single channel over
 * the whole table keeps every connected member's view current — RLS still gates
 * which rows a subscriber is actually sent (the `select` policy checks
 * `is_member()`), matching what the initial `listGenerations` read can see.
 *
 * Returns an unsubscribe function; call it on unmount.
 */
export function subscribeToGenerations(
  supabase: SupabaseClient,
  events: GenerationEvents,
): () => void {
  const channel = supabase
    .channel("generations-changes")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "generations" },
      async (payload) => {
        const gen = await hydrateGeneration(supabase, payload.new as Row);
        events.onInsert(gen);
      },
    )
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "generations" },
      (payload) => events.onUpdate(payload.new as Row),
    )
    .on(
      "postgres_changes",
      { event: "DELETE", schema: "public", table: "generations" },
      (payload) => events.onDelete((payload.old as { id: string }).id),
    );

  let cancelled = false;

  // The session comes from cookies (SSR), so the client's INITIAL_SESSION auth
  // event can land after we subscribe — priming Realtime auth first avoids an
  // unauthenticated subscribe that RLS would silently drop. Calling setAuth()
  // with no argument uses the client's accessToken callback, so token refresh
  // keeps working (passing an explicit token would disable it).
  supabase.realtime.setAuth().then(() => {
    if (!cancelled) channel.subscribe();
  });

  return () => {
    cancelled = true;
    supabase.removeChannel(channel);
  };
}
