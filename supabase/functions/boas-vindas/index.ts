// Envia o e-mail de boas-vindas com o cartão da equipe, uma vez por pessoa.
import { createClient } from "jsr:@supabase/supabase-js@2";

const APP = "https://jumphouseam.github.io/jump-house-app";
const TEAMS: Record<string, { name: string; color: string; dark: string; text: string }> = {
  aguia: { name: "Águia", color: "#2E62F0", dark: "#0C2470", text: "#FFFFFF" },
  onca: { name: "Onça", color: "#F39A1E", dark: "#8A4A06", text: "#FFFFFF" },
  jacare: { name: "Jacaré", color: "#5E8F30", dark: "#1C3510", text: "#FFFFFF" },
  camaleao: { name: "Camaleão", color: "#A6E02E", dark: "#2E7D8C", text: "#1A0B2E" },
};
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function html(nome: string, teamId: string, code: string) {
  const t = TEAMS[teamId];
  const first = esc(nome.split(" ")[0]);
  const full = esc(nome);
  const invite = `${APP}/c/${code}`;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Bem-vindo à Jump House</title><style>u + .body .gs{background:#000;mix-blend-mode:screen;display:block}u + .body .gd{background:#000;mix-blend-mode:difference;display:block}</style></head>
<body class="body" bgcolor="#EFE7FF" style="margin:0;padding:0;background-color:#EFE7FF;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#EFE7FF" style="background-color:#EFE7FF;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#2A0B52" style="max-width:520px;background-color:#2A0B52;background-image:linear-gradient(#2A0B52,#2A0B52);border-radius:24px;overflow:hidden;box-shadow:0 12px 40px rgba(42,11,82,.25);font-family:Arial,Helvetica,sans-serif;">
<tr><td align="center" style="padding:28px 24px 6px;">
<img src="${APP}/email/logo.png" width="52" alt="Jump House" style="display:block;border:0;">
<div class="gs"><div class="gd"><div style="margin-top:12px;font-size:13px;font-weight:700;color:#F5F04E;letter-spacing:3px;">BEM-VINDO À JUMP HOUSE</div>
<div style="margin-top:8px;font-size:30px;line-height:34px;font-weight:900;color:#FFFFFF;">UHUL, ${first.toUpperCase()}! 🎉</div></div></div>
</td></tr>
<tr><td style="padding:18px 22px 6px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${t.color}" style="background-color:${t.color};background-image:linear-gradient(${t.color},${t.color});border-radius:22px;border:3px solid #E8C766;">
<tr><td style="padding:18px 18px 0;">
<div class="gs"><div class="gd"><div style="font-size:11px;font-weight:700;letter-spacing:2px;color:${t.text};opacity:.85;">CREDENCIAL · ACAMP GAMES 2027</div>
<div style="margin-top:6px;font-size:24px;line-height:28px;font-weight:900;color:${t.text};">${full}</div>
<div style="margin-top:4px;font-size:15px;font-weight:700;color:${t.text};">Equipe ${t.name}</div></div></div>
</td></tr>
<tr><td align="center" style="padding:4px 10px 0;"><img src="${APP}/email/${teamId}.png" width="240" alt="Mascote da equipe ${t.name}" style="display:block;width:240px;max-width:80%;height:auto;border:0;"></td></tr>
<tr><td align="center" style="padding:0 18px 18px;"><img src="${APP}/email/t_${teamId}.png" width="260" alt="${t.name}" style="display:block;width:260px;max-width:85%;height:auto;border:0;"></td></tr>
</table>
</td></tr>
<tr><td style="padding:16px 28px 0;">
<div class="gs"><div class="gd"><p style="margin:0;font-size:16px;line-height:24px;color:#E2D6FA;">Seu cadastro tá feito e você já faz parte da <b style="color:#FFFFFF;">Equipe ${t.name}</b>. Agora é somar pontos até o <b style="color:#F5F04E;">Acamp Games, 19 a 21 de março</b>:</p>
<p style="margin:12px 0 0;font-size:15px;line-height:24px;color:#FFFFFF;">✅ Check-in na Jump House, todo sábado às 19h30<br>📖 Devocional do dia no app<br>🔥 Convide amigos com o seu link</p></div></div>
</td></tr>
<tr><td align="center" style="padding:22px 28px 6px;"><a href="${APP}/" style="display:inline-block;background-color:#F5F04E;color:#1A0B2E;font-size:17px;font-weight:900;letter-spacing:1px;text-decoration:none;padding:16px 36px;border-radius:16px;">ABRIR O APP</a></td></tr>
<tr><td style="padding:14px 28px 26px;">
<div class="gs"><div class="gd"><p style="margin:0;font-size:13px;line-height:20px;color:#A99BC9;">Seu link de convite: <a href="${invite}" style="color:#F5F04E;">${invite}</a><br>Quem entrar por ele cai direto na sua equipe e te dá pontos.</p></div></div>
</td></tr>
<tr><td align="center" bgcolor="#1A0B2E" style="padding:16px;background-color:#1A0B2E;background-image:linear-gradient(#1A0B2E,#1A0B2E);font-size:11px;color:#8F84AE;letter-spacing:2px;"><div class="gs"><div class="gd">JOVENS EM UNIDADE MULTIPLICANDO O PODER</div></div></td></tr>
</table></td></tr></table></body></html>`;
}

function vipHtml(nome: string, teamId: string) {
  const t = TEAMS[teamId];
  const full = esc(nome);
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Seja bem-vindo, Big Boss</title><style>u + .body .gs{background:#000;mix-blend-mode:screen;display:block}u + .body .gd{background:#000;mix-blend-mode:difference;display:block}</style></head>
<body class="body" bgcolor="#EFE7FF" style="margin:0;padding:0;background-color:#EFE7FF;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#EFE7FF" style="background-color:#EFE7FF;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#1A0B2E" style="max-width:520px;background-color:#1A0B2E;background-image:linear-gradient(#1A0B2E,#1A0B2E);border-radius:24px;overflow:hidden;box-shadow:0 12px 40px rgba(42,11,82,.3);font-family:Arial,Helvetica,sans-serif;border:3px solid #E8C766;">
<tr><td align="center" bgcolor="#3A0F6E" style="padding:30px 24px 22px;background-color:#3A0F6E;background-image:linear-gradient(#3A0F6E,#3A0F6E);">
<img src="${APP}/email/logo.png" width="64" alt="Jump House" style="display:block;border:0;">
<div class="gs"><div class="gd"><div style="margin-top:10px;font-size:13px;font-weight:700;color:#F5F04E;letter-spacing:4px;">CONVITE ESPECIAL · JUMP HOUSE</div>
<div style="margin-top:10px;font-size:34px;line-height:38px;font-weight:900;color:#FFFFFF;">SEJA BEM-VINDO,<br><span style="color:#F5F04E;">BIG BOSS!</span> 👑</div></div></div>
</td></tr>
<tr><td style="padding:22px 22px 6px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#E8B931" style="background-color:#E8B931;background-image:linear-gradient(#E8B931,#E8B931);border-radius:22px;border:3px solid #FFF3B0;">
<tr><td style="padding:18px 18px 0;" valign="top">
<div class="gs"><div class="gd"><div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#3A2400;">CREDENCIAL OURO · ACAMP GAMES 2027</div>
<div style="margin-top:6px;font-size:24px;line-height:28px;font-weight:900;color:#1A0B2E;">${full}</div>
<div style="margin-top:4px;font-size:14px;font-weight:800;color:#3A2400;">COORDENADOR DA REDE JUMP HOUSE</div></div></div>
<div style="margin-top:10px;display:inline-block;background-color:${t.color};color:${t.text};font-size:13px;font-weight:800;padding:6px 12px;border-radius:999px;">Escolheu a Equipe ${t.name}</div>
</td><td width="150" align="right" valign="bottom" style="padding:10px 10px 0 0;"><img src="${APP}/email/helcio.png" width="140" alt="" style="display:block;border:0;"></td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:12px 18px 0;"><img src="${APP}/email/${teamId}.png" width="180" alt="Mascote da equipe ${t.name}" style="display:block;width:180px;height:auto;border:0;"></td></tr>
<tr><td align="center" style="padding:0 18px 6px;"><img src="${APP}/email/t_${teamId}.png" width="220" alt="${t.name}" style="display:block;width:240px;height:auto;border:0;"></td></tr>
<tr><td style="padding:14px 28px 0;">
<div class="gs"><div class="gd"><p style="margin:0;font-size:16px;line-height:24px;color:#E2D6FA;">Pastor, é uma honra ter o senhor no app da <b style="color:#F5F04E;">Jump House</b>. Daqui o senhor acompanha cada jovem, cada equipe e cada nova vida rumo ao <b style="color:#FFFFFF;">Acamp Games, 19 a 21 de março</b>.</p>
<p style="margin:12px 0 0;font-size:15px;line-height:24px;color:#FFFFFF;">🏆 Ranking ao vivo das equipes<br>🔥 Novas vidas chegando pelos convites<br>📖 Devocional diário da rede</p></div></div>
</td></tr>
<tr><td align="center" style="padding:22px 28px 26px;"><a href="${APP}/" style="display:inline-block;background-color:#F5F04E;color:#1A0B2E;font-size:17px;font-weight:900;letter-spacing:1px;text-decoration:none;padding:16px 36px;border-radius:16px;">ABRIR O APP</a></td></tr>
<tr><td align="center" bgcolor="#12082A" style="padding:16px;background-color:#12082A;background-image:linear-gradient(#12082A,#12082A);font-size:11px;color:#8F84AE;letter-spacing:2px;"><div class="gs"><div class="gd">JOVENS EM UNIDADE MULTIPLICANDO O PODER</div></div></td></tr>
</table></td></tr></table></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const url = Deno.env.get("SUPABASE_URL")!;
    const user = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: { user: me } } = await user.auth.getUser();
    if (!me?.email) return new Response(JSON.stringify({ error: "sem_usuario" }), { status: 401, headers: cors });

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: p0 } = await admin.from("profiles").select("full_name, team_id, invite_code, welcome_sent_at, role, vip").eq("id", me.id).single();
    const body = await req.json().catch(() => ({}));
    const teste = body?.teste === true && p0?.role === "admin";
    const testeVip = teste && body?.vip === true;
    const p = teste ? { ...p0, full_name: p0?.full_name || "Jump House", team_id: body.equipe in TEAMS ? body.equipe : "aguia", welcome_sent_at: null, vip: testeVip ? "pastor" : p0?.vip } : p0;
    if (!p?.team_id || !p.full_name || !TEAMS[p.team_id]) return new Response(JSON.stringify({ skip: "sem_equipe" }), { headers: cors });
    if (p.welcome_sent_at) return new Response(JSON.stringify({ skip: "ja_enviado" }), { headers: cors });

    const key = Deno.env.get("BREVO_API_KEY");
    if (!key) return new Response(JSON.stringify({ error: "sem_chave" }), { status: 500, headers: cors });
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Jump House", email: Deno.env.get("SENDER_EMAIL") ?? "jumphouseam@gmail.com" },
        to: [{ email: me.email, name: p.full_name }],
        subject: p.vip === "pastor" ? "Seja bem-vindo, Big Boss! 👑" : `Bem-vindo à Equipe ${TEAMS[p.team_id].name}, ${p.full_name.split(" ")[0]}! 🔥`,
        htmlContent: p.vip === "pastor" ? vipHtml(p.full_name, p.team_id) : html(p.full_name, p.team_id, p.invite_code),
      }),
    });
    if (!r.ok) return new Response(JSON.stringify({ error: "brevo", status: r.status, detail: await r.text() }), { status: 502, headers: cors });
    if (!teste) await admin.from("profiles").update({ welcome_sent_at: new Date().toISOString() }).eq("id", me.id);
    return new Response(JSON.stringify({ ok: true }), { headers: cors });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: cors });
  }
});
