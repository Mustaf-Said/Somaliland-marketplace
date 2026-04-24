"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "@/api/supabaseClient";

type PresenceContextValue = {
  onlineUserIds: Set<string>;
  isUserOnline: (userId: string | null | undefined) => boolean;
  presenceStatus: "connecting" | "connected" | "error";
};

const PresenceContext = createContext<PresenceContextValue>({
  onlineUserIds: new Set<string>(),
  isUserOnline: () => false,
  presenceStatus: "connecting",
});

type PresenceProviderProps = {
  userId: string | null | undefined;
  children: React.ReactNode;
};

/**
 * Globally tracks which users are online across the whole site.
 *
 * The provider subscribes to a single "online-users" Supabase realtime
 * channel. If the current user is authenticated, their id is tracked on
 * that channel; otherwise the provider only observes state. Any page can
 * then ask `isUserOnline(someUserId)` to render a presence indicator.
 */
export function PresenceProvider({ userId, children }: PresenceProviderProps) {
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(
    () => new Set<string>()
  );
  const [presenceStatus, setPresenceStatus] = useState<
    "connecting" | "connected" | "error"
  >("connecting");

  useEffect(() => {
    const presenceKey =
      userId || `guest-${Math.random().toString(36).slice(2, 10)}`;

    const channel = supabase.channel("online-users", {
      config: {
        presence: {
          key: presenceKey,
        },
      },
    });

    const syncPresence = () => {
      const state = channel.presenceState() as Record<
        string,
        Array<Record<string, unknown>>
      >;
      const ids = new Set<string>();
      for (const metas of Object.values(state)) {
        for (const meta of metas || []) {
          const metaUserId =
            typeof meta.userId === "string"
              ? meta.userId
              : typeof meta.user_id === "string"
                ? meta.user_id
                : "";
          if (metaUserId) {
            ids.add(metaUserId);
          }
        }
      }
      setOnlineUserIds(ids);
    };

    channel
      .on("presence", { event: "sync" }, syncPresence)
      .on("presence", { event: "join" }, syncPresence)
      .on("presence", { event: "leave" }, syncPresence)
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setPresenceStatus("connected");
          if (userId) {
            await channel.track({
              userId,
              onlineAt: new Date().toISOString(),
            });
          }
          syncPresence();
          return;
        }

        if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          setPresenceStatus("error");
          return;
        }

        setPresenceStatus("connecting");
      });

    const handleBeforeUnload = () => {
      void channel.untrack?.();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      void channel.untrack?.();
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const value = useMemo<PresenceContextValue>(
    () => ({
      onlineUserIds,
      isUserOnline: (id) => (id ? onlineUserIds.has(id) : false),
      presenceStatus,
    }),
    [onlineUserIds, presenceStatus]
  );

  return (
    <PresenceContext.Provider value={value}>
      {children}
    </PresenceContext.Provider>
  );
}

export function useOnlinePresence() {
  return useContext(PresenceContext);
}
