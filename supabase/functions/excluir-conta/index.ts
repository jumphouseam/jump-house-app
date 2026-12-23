// A própria pessoa apaga a conta dela. Só aceita o usuário do token: não recebe o id de ninguém.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const J = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return J({ ok: false }, 405);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: { user } } = await sb.auth.getUser((req.headers.get("Authorization") || "").replace(/^Bearer /i, ""));
  if (!user) return J({ ok: false }, 401);
  const body = await req.json().catch(() => ({}));
  if (body?.confirmar !== "APAGAR") return J({ ok: false }, 400);

  const { data: eu, error: e0 } = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (e0) return J({ ok: false }, 500);
  if (eu?.role === "admin") {
    const { count, error } = await sb.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
    if (error) return J({ ok: false }, 500);
    if ((count ?? 0) <= 1) return J({ ok: false, motivo: "unico_admin" });
  }
  // Fotos: a pasta tem o id da pessoa
  for (let i = 0; i < 50; i++) {
    const { data, error } = await sb.storage.from("selfies").list(user.id, { limit: 100 });
    if (error) return J({ ok: false }, 500);
    if (!data?.length) break;
    const r = await sb.storage.from("selfies").remove(data.map((f) => `${user.id}/${f.name}`));
    if (r.error) return J({ ok: false }, 500);
  }
  // Quem entrou pelo convite dela continua no app, só perde o vínculo
  const v = await sb.from("profiles").update({ invited_by: null }).eq("invited_by", user.id);
  if (v.error) return J({ ok: false }, 500);
  // Perfil, pontos, check-ins, respostas e avisos saem junto (on delete cascade)
  const d = await sb.auth.admin.deleteUser(user.id);
  if (d.error) return J({ ok: false }, 500);
  return J({ ok: true });
});
