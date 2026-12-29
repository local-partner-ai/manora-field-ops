// First sign-in: an invited person chooses their own password. Without a valid invite, nothing is created.
// A sign-up link is an invite whose email is "link:<id>": the person gives their own name and email.
// It only ever makes a new site user, and can't touch an account that already exists.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const sha = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Not allowed" });
  let email = "", code = "", password = "", link = "", name = "";
  try {
    const b = await req.json();
    email = String(b.email ?? "").trim().toLowerCase();
    code = String(b.code ?? "").trim().toUpperCase();
    password = String(b.password ?? "");
    link = String(b.link ?? "").trim().toLowerCase();
    name = String(b.name ?? "").trim().slice(0, 60);
  } catch { return reply(400, { error: "Bad request" }); }
  if (password.length < 10) return reply(400, { error: "Use a password of at least 10 characters." });
  if (link && (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return reply(400, { error: "Enter your name and a valid email." });
  const key = link ? "link:" + link : email;

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const bad = () => reply(403, { error: link ? "This sign-up link has been used or has expired. Ask for a new one." : "That email and invite code don't match, or the invite has expired." });
  const { data: inv } = await db.from("invites").select("*").eq("email", key).maybeSingle();
  if (!inv || (link && inv.role !== "site") || (!link && key.startsWith("link:")) || inv.used_at || inv.attempts >= 10 || new Date(inv.expires_at) < new Date()) return bad();
  if ((await sha(key + ":" + code)) !== inv.code_hash) {
    await db.from("invites").update({ attempts: inv.attempts + 1 }).eq("email", key);
    return bad();
  }
  // Claim the invite first so it can't be used twice at once.
  const { data: claimed } = await db.from("invites").update({ used_at: new Date().toISOString() })
    .eq("email", key).is("used_at", null).select();
  if (!claimed?.length) return bad();
  const release = () => db.from("invites").update({ used_at: null }).eq("email", key);

  let id: string | undefined;
  const made = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (made.data?.user) id = made.data.user.id;
  else if (link) { await release(); return reply(400, { error: "That email already has an account, or can't be used. Sign in instead, or use another email." }); }
  else {
    // The account exists already: a fresh invite works as a password reset.
    for (let page = 1; !id && page < 20; page++) {
      const { data } = await db.auth.admin.listUsers({ page, perPage: 200 });
      id = data?.users.find((u) => u.email?.toLowerCase() === email)?.id;
      if (!data || data.users.length < 200) break;
    }
    const up = id ? await db.auth.admin.updateUserById(id, { password, email_confirm: true }) : null;
    if (!up || up.error) { await release(); return reply(400, { error: made.error?.message ?? "Could not create the account." }); }
  }
  const { error } = await db.from("members").upsert({ user_id: id, name: link ? name : inv.name, role: inv.role });
  if (error) { await release(); return reply(500, { error: "Could not finish setting up. Try again." }); }
  return reply(200, { ok: true });
});
