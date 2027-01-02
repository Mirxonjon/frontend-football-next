"use client";

import { useCallback, useEffect, useState } from "react";
import FT_API from "@/api/api";
import { tokens } from "@/api/tokens";

export interface Notice {
  id: number;
  type: string;
  titleUz: string;
  titleRu: string;
  messageUz: string;
  messageRu: string;
  isRead: boolean;
  createdAt: string;
}

/** Older ones stay in the database but are not shown (owner's decision, 2027-01-02). */
const DAYS = 14;
// shortcut: no "load more", add it if a coach can get more than this in two weeks
const LIMIT = 50;

/** The coach's notifications for the bell: both headers (main site and Murabbiy) use it. */
export function useNotifications() {
  const [signedIn, setSignedIn] = useState(false);
  const [items, setItems] = useState<Notice[] | null>(null);
  const [unread, setUnread] = useState(0);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setSignedIn(!!tokens.access);
    if (!tokens.access) return false;
    try {
      // `background`: an ended session must not throw a reader of a public page to /login
      const { data } = await FT_API.get("notifications", { params: { days: DAYS, limit: LIMIT }, background: true });
      setItems(data.data.items);
      setUnread(data.data.meta.unreadCount);
      setFailed(false);
      return true;
    } catch {
      setSignedIn(!!tokens.access);
      setFailed(true);
      return false;
    }
  }, []);

  useEffect(() => {
    load();
    const back = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [load]);

  /** The list was opened: get the newest, then count them all as read. The new ones stay marked while it is open. */
  const open = useCallback(async () => {
    if (!(await load())) return;
    try {
      await FT_API.patch("notifications/read-all", null, { params: { days: DAYS }, background: true });
      setUnread(0);
    } catch {
      /* stays unread, the next opening tries again */
    }
  }, [load]);

  return { signedIn, items, unread, failed, open };
}
