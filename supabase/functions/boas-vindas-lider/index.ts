// E-mail de boas-vindas dos líderes (link /lideres). Uma vez por pessoa.
import { createClient } from "jsr:@supabase/supabase-js@2";

const APP = "https://jumphouseam.github.io/jump-house-app";
const TEAMS: Record<string, { name: string; color: string; text: string }> = {
  aguia: { name: "Águia", color: "#2E62F0", text: "#FFFFFF" },
  onca: { name: "Onça", color: "#F39A1E", text: "#1A0B2E" },
  jacare: { name: "Jacaré", color: "#5E8F30", text: "#FFFFFF" },
  camaleao: { name: "Camaleão", color: "#A6E02E", text: "#1A0B2E" },
};
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const J = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: cors });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const W = (x: string) => `<div class="gs"><div class="gd">${x}</div></div>`;
const solid = (c: string) => `bgcolor="${c}" style="background-color:${c};background-image:linear-gradient(${c},${c});`;
const step = (n: string, t: string, d: string) => `<tr><td width="44" valign="top" style="padding:0 12px 16px 0;"><div style="width:36px;height:36px;line-height:36px;border-radius:12px;background-color:#F5F04E;color:#1A0B2E;font-size:18px;font-weight:900;text-align:center;">${n}</div></td><td style="padding:0 0 16px;">${W(`<div style="font-size:16px;line-height:22px;font-weight:800;color:#FFFFFF;">${t}</div><div style="font-size:14px;line-height:21px;color:#E2D6FA;">${d}</div>`)}</td></tr>`;

function html(nome: string, teamId: string, code: string, cap: boolean) {
  const t = TEAMS[teamId], first = esc(nome.trim().split(" ")[0]), full = esc(nome), invite = `${APP}/c/${code}`;
  const zap = "https://wa.me/?text=" + encodeURIComponent(`Bora pra Jump House! Entra pelo meu convite: ${invite}`);
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Bora, ${first}!</title><style>u + .body .gs{background:#000;mix-blend-mode:screen;display:block}u + .body .gd{background:#000;mix-blend-mode:difference;display:block}</style></head>
<body class="body" bgcolor="#EFE7FF" style="margin:0;padding:0;background-color:#EFE7FF;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#EFE7FF" style="background-color:#EFE7FF;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" ${solid("#1A0B2E")}max-width:520px;border-radius:24px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;border:3px solid #F5F04E;">
<tr><td align="center" ${solid("#3A0F6E")}padding:30px 24px 24px;"><img src="${APP}/email/logo.png" width="60" alt="Jump House" style="display:block;border:0;">
${W(`<div style="margin-top:12px;font-size:13px;font-weight:700;color:#F5F04E;letter-spacing:4px;">CONVITE ESPECIAL · LÍDERES</div><div style="margin-top:10px;font-size:34px;line-height:38px;font-weight:900;color:#FFFFFF;">BORA, ${first.toUpperCase()}!<br><span style="color:#F5F04E;">${cap ? "ESSE TIME É SEU" : "A REDE CONTA COM VOCÊ"}</span> 🔥</div>`)}</td></tr>
<tr><td style="padding:22px 22px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" ${solid(t.color)}border-radius:22px;border:3px solid #E8C766;">
<tr><td style="padding:18px 18px 0;color:${t.text};"><div style="font-size:11px;font-weight:700;letter-spacing:2px;color:${t.text};">CREDENCIAL DE LIDERANÇA · ACAMP GAMES 2027</div><div style="margin-top:6px;font-size:24px;line-height:28px;font-weight:900;color:${t.text};">${full}</div><div style="margin-top:4px;font-size:15px;font-weight:800;color:${t.text};">${cap ? "Líder da Equipe " : "Líder na Equipe "}${t.name}</div></td></tr>
<tr><td align="center" style="padding:4px 10px 0;"><img src="${APP}/email/${teamId}.png" width="230" alt="Mascote da equipe ${t.name}" style="display:block;width:230px;max-width:80%;height:auto;border:0;"></td></tr>
<tr><td align="center" style="padding:0 18px 18px;"><img src="${APP}/email/t_${teamId}.png" width="250" alt="${t.name}" style="display:block;width:250px;max-width:85%;height:auto;border:0;"></td></tr></table></td></tr>
<tr><td style="padding:18px 28px 0;">${W(`<p style="margin:0;font-size:16px;line-height:25px;color:#E2D6FA;">Tem jovem que só vai chegar na Jump House porque <b style="color:#FFFFFF;">você chamou</b>. O app existe pra isso: cuidar de cada um e fazer a rede crescer junta até o <b style="color:#F5F04E;">Acamp Games, 19 a 21 de março</b>.</p>`)}</td></tr>
<tr><td style="padding:22px 28px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${step("1", "Coloca o app na tela inicial", "No iPhone: Compartilhar e Adicionar à Tela de Início. No Android: menu do navegador e Adicionar à tela inicial.")}
${step("2", "Manda o seu convite", "Quem entra pelo seu link cai na sua equipe e soma pra você.")}
${step("3", "Faz o devocional de hoje", "Leva poucos minutos, e o seu exemplo puxa a galera.")}
</table></td></tr>
<tr><td align="center" style="padding:8px 28px 10px;"><a href="${APP}/" style="display:inline-block;background-color:#F5F04E;color:#1A0B2E;font-size:17px;font-weight:900;letter-spacing:1px;text-decoration:none;padding:16px 36px;border-radius:16px;">ABRIR O APP</a></td></tr>
<tr><td align="center" style="padding:4px 28px 26px;"><a href="${zap}" style="color:#F5F04E;font-size:15px;font-weight:800;">Mandar meu convite no WhatsApp</a></td></tr>
<tr><td align="center" ${solid("#12082A")}padding:16px;font-size:11px;color:#8F84AE;letter-spacing:2px;">${W("JOVENS EM UNIDADE MULTIPLICANDO O PODER")}</td></tr>
</table></td></tr></table></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const user = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: { user: me } } = await user.auth.getUser();
    if (!me?.email) return J({ error: "sem_usuario" }, 401);
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: p } = await admin.from("profiles").select("full_name, team_id, invite_code, welcome_sent_at, role, vip").eq("id", me.id).single();
    const body = await req.json().catch(() => ({}));
    const teste = body?.teste === true && p?.role === "admin";
    const team = teste ? (body.equipe in TEAMS ? body.equipe : "aguia") : p?.team_id;
    const nome = p?.full_name || (teste ? "Jump House" : "");
    if (!nome || !TEAMS[team]) return J({ skip: "sem_equipe" });
    if (!teste && p?.welcome_sent_at) return J({ skip: "ja_enviado" });
    const key = Deno.env.get("BREVO_API_KEY");
    if (!key) return J({ error: "sem_chave" }, 500);
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Jump House", email: Deno.env.get("SENDER_EMAIL") ?? "jumphouseam@gmail.com" },
        to: [{ email: me.email, name: nome }],
        subject: `Bora, ${nome.trim().split(" ")[0]}! A Jump House conta com você 🔥`,
        htmlContent: html(nome, team, p!.invite_code, p?.vip === "capitao"),
      }),
    });
    if (!r.ok) return J({ error: "brevo", status: r.status }, 502);
    if (!teste) await admin.from("profiles").update({ welcome_sent_at: new Date().toISOString() }).eq("id", me.id);
    return J({ ok: true });
  } catch (e) {
    console.error(String(e));
    return J({ error: "erro" }, 500);
  }
});
