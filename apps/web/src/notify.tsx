// The badges' numbers: fetched when someone signs in, every minute while the tab is open and whenever the
// tab comes back into view. Pages that clear something (open a ticket, look at a list) call refreshNotes().

import { useEffect, useSyncExternalStore } from "react";
import { api, type NoteKind, type Notes } from "./api";
import { useAuth } from "./auth";
import { useLang } from "./site4site/lang";

const POLL_MS = 60_000;

let notes: Notes | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function refreshNotes() {
  api.notifications.get().then(
    (n) => {
      notes = n;
      emit();
    },
    () => {},
  );
}

/** Marks a kind as seen now and clears its badge at once. */
export function markSeen(kind: NoteKind) {
  if (notes) {
    notes = kind === "replies" ? { ...notes, replies: [] } : notes.admin ? { ...notes, admin: { ...notes.admin, [kind]: 0 } } : notes;
    emit();
  }
  api.notifications.seen(kind).then(refreshNotes, () => {});
}

/** The current numbers (null while signed out or loading). Mount once with `poll` to keep them fresh. */
export function useNotes(poll = false): Notes | null {
  const { user } = useAuth();
  const value = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => notes,
  );
  useEffect(() => {
    if (!poll) return;
    if (!user) {
      notes = null;
      emit();
      return;
    }
    refreshNotes();
    const timer = setInterval(() => document.visibilityState === "visible" && refreshNotes(), POLL_MS);
    const onShow = () => document.visibilityState === "visible" && refreshNotes();
    document.addEventListener("visibilitychange", onShow);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [poll, user]);
  return user ? value : null;
}

/** Everything waiting for this user: their own news plus, for an admin, the panel's. */
export function noteTotal(n: Notes | null): number {
  if (!n) return 0;
  const a = n.admin;
  return n.orders + n.tickets + n.replies.length + (a ? a.siteOrders + a.tickets + a.comments + a.users + a.waitlist : 0);
}

/** A small glowing count on a menu item; nothing when zero. */
export function Badge({ n, label }: { n: number; label?: string }) {
  const { t, num } = useLang();
  if (n <= 0) return null;
  return (
    <b className="nt-badge" aria-label={label ?? t(`${num(n)} new`, `${num(n)} مورد تازه`)}>
      {n > 99 ? `${num(99)}+` : num(n)}
    </b>
  );
}
