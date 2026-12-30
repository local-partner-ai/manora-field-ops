// People page: directors see who has access, make one-time links, and remove or restore access.
// A sign-up link is an invite whose email is "link:<id>". A password link is an invite for the person's own email.
// Both are used up by the join function. Only a hash of the code is stored.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s: string) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
const random = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
const DAY = 86400000;
const UUID = /^[0-9a-f-]{36}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Not allowed" });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const failed = () => reply(400, { error: "That did not work. Try again." });

  const { data: who } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace(/^Bearer /i, ""));
  const me = who?.user?.id;
  const { data: mine } = me ? await db.from("members").select("role,removed_at").eq("user_id", me).maybeSingle() : { data: null };
  if (!me || mine?.role !== "director" || mine.removed_at) return reply(403, { error: "Only a director can manage people." });

  let b: Record<string, unknown> = {};
  try { b = await req.json() ?? {}; } catch { return reply(400, { error: "Bad request" }); }
  const id = String(b.id ?? "");

  // Puts a fresh code on an invite and returns what goes in the link.
  const link = async (email: string, name: string, role: string, ms: number) => {
    const code = random(12).toUpperCase(), expires_at = new Date(Date.now() + ms).toISOString();
    const { error } = await db.from("invites").upsert({
      email, name, role, code_hash: await sha(email + ":" + code), attempts: 0, expires_at, used_at: null,
      created_at: new Date().toISOString(),
    });
    if (error) return failed();
    return reply(200, { kind: email.startsWith("link:") ? "join" : "set", key: email.replace(/^link:/, ""), code, expires_at });
  };

  if (b.action === "list") {
    const [m, i, u] = await Promise.all([
      db.from("members").select("user_id,name,role,removed_at").order("created_at"),
      db.from("invites").select("email,name,role,expires_at").is("used_at", null).lt("attempts", 10)
        .gt("expires_at", new Date().toISOString()).order("created_at"),
      db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    ]);
    if (m.error || i.error || u.error) return failed();
    const users = new Map(u.data.users.map((x) => [x.id, x]));
    const people = m.data.map((x) => ({ ...x, email: users.get(x.user_id)?.email ?? "", last: users.get(x.user_id)?.last_sign_in_at ?? null }));
    return reply(200, { people, links: i.data.map((x) => ({ ...x, reset: people.some((p) => p.email === x.email) })) });
  }
  if (b.action === "invite") {
    const name = String(b.name ?? "").trim().slice(0, 60);
    if (!name) return reply(400, { error: "Add the person's name." });
    return link("link:" + random(8), name, "site", 14 * DAY);
  }
  if (b.action === "renew" || b.action === "cancel") {
    const { data: inv } = await db.from("invites").select("email,name,role").eq("email", id).is("used_at", null).maybeSingle();
    if (!inv) return reply(400, { error: "That link has already been used." });
    if (b.action === "renew") return link(inv.email, inv.name, inv.role, 14 * DAY);
    const { error } = await db.from("invites").update({ expires_at: new Date(0).toISOString() }).eq("email", id).is("used_at", null);
    return error ? failed() : reply(200, { ok: true });
  }
  if (b.action === "reset" || b.action === "remove" || b.action === "restore") {
    if (!UUID.test(id)) return reply(400, { error: "Bad request" });
    const { data: m } = await db.from("members").select("name,role,removed_at").eq("user_id", id).maybeSingle();
    const { data: u } = await db.auth.admin.getUserById(id);
    const email = u?.user?.email?.toLowerCase();
    if (!m || !email) return reply(400, { error: "That person no longer has an account." });
    if (b.action === "reset") {
      if (m.removed_at) return reply(400, { error: "Give access back first." });
      return link(email, m.name, m.role, DAY);
    }
    if (id === me) return reply(400, { error: "You can't change your own access." });
    if (b.action === "remove") {
      const { error: e } = await db.from("invites").update({ expires_at: new Date(0).toISOString() }).eq("email", email).is("used_at", null);
      if (e) return failed();
    }
    const { error } = await db.from("members").update({ removed_at: b.action === "remove" ? new Date().toISOString() : null }).eq("user_id", id);
    return error ? failed() : reply(200, { ok: true });
  }
  return reply(400, { error: "Bad request" });
});
