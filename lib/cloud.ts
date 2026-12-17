import { createClient } from "@supabase/supabase-js";
import { useEffect, useState, useRef } from "react";
import { Data, empty } from "./training";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const cloud = url && key ? createClient(url, key) : null;
export const preview = process.env.NEXT_PUBLIC_PRACTICE === "true";
const storageKey = "fitpulse-guest-v1";
export async function request(path: string, body: object) {
  const token = (await cloud?.auth.getSession())?.data.session?.access_token;
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw Error("Request failed");
  return response.json();
}
// Visitors use localStorage. Signed-in users have a separate, private row.
export function useTraining() {
  const [data, setData] = useState<Data>(empty);
  const [account, setAccount] = useState<{ email?: string; id: string } | null>(
    null,
  );
  const [status, setStatus] = useState("Loading");
  const revision = useRef(0),
    ready = useRef(false),
    queue = useRef(Promise.resolve());
  useEffect(() => {
    let live = true;
    async function load() {
      const user = (await cloud?.auth.getSession())?.data.session?.user;
      if (!live) return;
      if (user && cloud) {
        setAccount(user);
        const { data: row, error } = await cloud
          .from("training")
          .select("payload,revision")
          .eq("user_id", user.id)
          .maybeSingle();
        if (!live) return;
        if (error) {
          setStatus("Cloud unavailable. Check setup and reload.");
          return;
        }
        revision.current = row?.revision ?? 0;
        setData(row?.payload ?? empty);
      } else
        setData(
          JSON.parse(localStorage.getItem(storageKey) ?? "null") ?? empty,
        );
      ready.current = true;
      setStatus("");
    }
    load().catch(() => setStatus("Could not load your data. Reload to retry."));
    return () => {
      live = false;
    };
  }, []);
  function save(next: Data) {
    if (!ready.current) return;
    setData(next);
    if (!cloud || !account) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
        setStatus("");
      } catch {
        setStatus("Storage unavailable. Changes are temporary.");
      }
      return;
    }
    const db = cloud;
    setStatus("Saving…");
    // Serialize writes. Reject stale snapshots instead of overwriting another tab.
    queue.current = queue.current
      .then(async () => {
        if (!ready.current) return;
        const row = {
          user_id: account.id,
          payload: next,
          revision: revision.current + 1,
        };
        const query =
          revision.current === 0
            ? db.from("training").insert(row)
            : db
                .from("training")
                .update(row)
                .eq("user_id", account.id)
                .eq("revision", revision.current);
        const { error } = await query.select("revision").single();
        if (error) throw error;
        revision.current++;
        setStatus("");
      })
      .catch(() => {
        ready.current = false;
        setStatus(
          "Cloud save failed or another tab changed your data. Reload before editing.",
        );
      });
  }
  return { data, account, status, save };
}
