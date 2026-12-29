// MODO DEMONSTRAÇÃO: imita o Supabase com dados de exemplo salvos no próprio aparelho.
const KEY = 'jh_demo_db_v1';
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
const uid = () => 'u' + Math.random().toString(36).slice(2, 10);
const NAMES = [['Lucas Andrade', 'aguia', 'Ponta Negra', 214], ['Bia Souza', 'onca', 'Tarumã', 198], ['Rafa Lima', 'camaleao', 'Flores', 176], ['Pedro Costa', 'jacare', 'Aleixo', 162], ['Júlia Rocha', 'onca', 'Parque 10', 151], ['Mateus Nunes', 'aguia', 'Compensa', 140], ['Ana Luiza', 'jacare', 'Cidade Nova', 128], ['Davi Melo', 'camaleao', 'Dom Pedro', 117], ['Sara Freitas', 'aguia', 'Japiim', 104], ['Gabi Ramos', 'onca', 'Centro', 96], ['João Vitor', 'jacare', 'Adrianópolis', 88], ['Lara Pinto', 'camaleao', 'Coroado', 75]];
function seed() {
  const profiles = NAMES.map(([n, t, b], i) => ({ id: 'demo' + i, full_name: n, team_id: t, bairro: b, invite_code: 'demo000' + (i % 10), avatar: {}, is_cell_leader: false, birth_date: i === 1 ? '2008-' + today().slice(5) : '2007-05-0' + ((i % 9) + 1), onboarding_done: true }));
  const reasons = ['presenca_jump', 'nova_vida_g1', 'devocional', 'celula', 'presenca_g1'];
  const points = [];
  NAMES.forEach(([, t, , pts], i) => { points.push({ id: points.length + 1, user_id: 'demo' + i, team_id: t, amount: pts, reason: reasons[i % 5], created_at: new Date(Date.now() - i * 600000).toISOString() }); });
  [['aguia', 420], ['onca', 510], ['jacare', 300], ['camaleao', 380]].forEach(([t, a]) => points.push({ id: points.length + 1, user_id: null, team_id: t, amount: a, reason: 'prova', created_at: new Date(Date.now() - 86400000).toISOString() }));
  const devotionals = [{ id: 1, dev_date: today(), title: 'Coragem pra começar de novo', verse_ref: 'Isaías 43:19', verse_text: 'Eis que faço uma coisa nova; agora sairá à luz; porventura não a percebeis?', body: 'Tem dia que a gente acorda achando que já perdeu a chance. Mas Deus é especialista em recomeços. Ele não olha só pro que você foi ontem: ele vê quem você pode ser hoje.\n\nRecomeçar não é fraqueza. É fé em ação. Hoje, entrega pra Deus aquilo que você acha que não tem mais jeito, e dá o primeiro passo.', challenge: 'Manda uma mensagem pra alguém que você não fala há tempo e convida pra Jump House no sábado.', questions: [{ q: 'Qual versículo o devocional usou?', options: ['Isaías 43:19', 'João 3:16', 'Salmos 23:1'], correct: 0 }, { q: 'Segundo o texto, recomeçar é...', options: ['Fraqueza', 'Fé em ação', 'Perda de tempo'], correct: 1 }, { q: 'Deus é especialista em quê?', options: ['Cobranças', 'Recomeços', 'Regras'], correct: 1 }, { q: 'Qual é o desafio do dia?', options: ['Ler 3 capítulos', 'Jejuar', 'Convidar alguém pra Jump House'], correct: 2 }] }];
  return { profiles, points, checkins: [], devotionals, devotional_answers: [], provas: [], eventos: [{ id: 1, titulo: 'Ação Solidária', selo: 'Jump nas Ruas', data: '2026-12-28', local: 'Manaus', descricao: 'Faça parte dessa ação. Doe 1 kg de alimento não perecível.\n\nPonto de coleta: sábado, 26/12, na Jump House, no Templo MIR.', whatsapp: '5592992819314', arte: 'acao-solidaria' }], settings: [{ id: 1, church_lat: -3.0846, church_lng: -60.0727, church_radius_m: 300, troca_ate: '2026-12-31T23:59:59-04:00' }], pedidos_troca: [], inscricoes_acamp: [], session: null };
}
let db; try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { db = seed(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
const listeners = new Set();
const fire = () => listeners.forEach((f) => f('SIGNED_IN', db.session));

function view(name) {
  const sum = (f) => db.points.filter(f).reduce((a, p) => a + Number(p.amount), 0);
  if (name === 'profiles_public') return db.profiles.map(({ id, full_name, bairro, team_id, avatar, is_cell_leader, invite_code }) => ({ id, full_name, bairro, team_id, avatar, is_cell_leader, invite_code }));
  if (name === 'ranking_individual') return db.profiles.filter((p) => p.team_id).map((p) => ({ id: p.id, full_name: p.full_name, bairro: p.bairro, team_id: p.team_id, avatar: p.avatar, total: sum((x) => x.user_id === p.id) }));
  if (name === 'ranking_equipes') return [['aguia', 'Águia', '#2E62F0'], ['onca', 'Onça', '#F39A1E'], ['jacare', 'Jacaré', '#5E8F30'], ['camaleao', 'Camaleão', '#A6E02E']].map(([id, n, c]) => ({ id, name: n, color: c, total: sum((x) => x.team_id === id) }));
  if (name === 'aniversariantes_hoje') return db.profiles.filter((p) => p.birth_date && p.birth_date.slice(5) === today().slice(5)).map((p) => ({ id: p.id, full_name: p.full_name, team_id: p.team_id }));
  if (name === 'avisos_auto' && !db.avisos_auto) db.avisos_auto = [['devocional', 'Devocional do dia', 'Todo dia, 7h'], ['aniversario', 'Aniversariantes', 'Todo dia, 8h'], ['culto_sabado', 'Hoje tem Jump House', 'Sábado, 16h'], ['checkin_sabado', 'Check-in aberto (sábado)', 'Sábado, 19h'], ['culto_domingo', 'Hoje tem culto de domingo', 'Domingo, 14h'], ['checkin_domingo', 'Check-in aberto (domingo)', 'Domingo, 17h']].map(([chave, nome, quando], ordem) => ({ chave, nome, quando, ordem, ligado: true }));
  return db[name] || (db[name] = []);
}
function Q(table) {
  const st = { f: [], ord: null, lim: null, one: null, op: 'select', val: null, head: false, count: false };
  const run = () => {
    let rows = view(table);
    const match = (r) => st.f.every((fn) => fn(r));
    if (st.op === 'delete') { for (let i = rows.length - 1; i >= 0; i--) if (match(rows[i])) rows.splice(i, 1); save(); return { data: null, error: null }; }
    if (st.op === 'update') { const mu = rows.filter(match); mu.forEach((r) => Object.assign(r, st.val)); save(); return { data: st.one ? mu[0] || null : mu, error: null }; }
    if (st.op === 'insert' || st.op === 'upsert') {
      const arr = [].concat(st.val).map((v) => ({ id: rows.length + 1 + Math.floor(Math.random() * 1e6), created_at: new Date().toISOString(), ...v }));
      if (st.op === 'upsert') arr.forEach((v) => { const i = rows.findIndex((r) => (v.team_id && table === 'team_links' ? r.team_id === v.team_id : r.dev_date && r.dev_date === v.dev_date)); if (i >= 0) rows[i] = { ...rows[i], ...v }; else rows.push(v); }); else rows.push(...arr);
      save(); return { data: st.one ? arr[0] : arr, error: null };
    }
    rows = rows.filter(match);
    if (st.ord) rows = [...rows].sort((a, b) => (a[st.ord.c] > b[st.ord.c] ? 1 : a[st.ord.c] < b[st.ord.c] ? -1 : 0) * (st.ord.asc ? 1 : -1));
    if (st.lim) rows = rows.slice(0, st.lim);
    rows = rows.map((r) => JSON.parse(JSON.stringify(r)));
    if (st.head) return { data: null, count: rows.length, error: null };
    if (st.one) return { data: rows[0] || null, error: st.one === 'single' && !rows[0] ? { message: 'not found' } : null };
    return { data: rows, count: rows.length, error: null };
  };
  const q = {
    select(_c, o) { if (o?.head) st.head = true; return q; },
    eq(c, v) { st.f.push((r) => r[c] === v); return q; },
    gte(c, v) { st.f.push((r) => r[c] >= v); return q; },
    delete() { st.op = 'delete'; return q; },
    in(c, v) { st.f.push((r) => v.includes(r[c])); return q; },
    not(c, _o, v) { st.f.push((r) => r[c] !== v); return q; },
    neq(c, v) { st.f.push((r) => r[c] !== v); return q; },
    order(c, o) { st.ord = { c, asc: o?.ascending !== false }; return q; },
    limit(n) { st.lim = n; return q; },
    maybeSingle() { st.one = 'maybe'; return q; },
    single() { st.one = 'single'; return q; },
    update(v) { st.op = 'update'; st.val = v; return q; },
    insert(v) { st.op = 'insert'; st.val = v; return q; },
    upsert(v) { st.op = 'upsert'; st.val = v; return q; },
    then(res, rej) { try { return Promise.resolve(run()).then(res, rej); } catch (e) { return Promise.reject(e).then(res, rej); } }
  };
  return q;
}
const give = (u, a, r) => { const p = db.profiles.find((x) => x.id === u); if (p) db.points.push({ id: Date.now() + Math.random(), user_id: u, team_id: p.team_id, amount: a, reason: r, created_at: new Date().toISOString() }); };
export const mockSupabase = {
  demo: true,
  banco: () => db, guarda: () => save(),
  auth: {
    getSession: async () => ({ data: { session: db.session } }),
    onAuthStateChange: (f) => { listeners.add(f); return { data: { subscription: { unsubscribe: () => listeners.delete(f) } } }; },
    verifyOtp: async ({ token }) => (token === '123456' ? login() : { error: { message: 'x' } }), signInWithOAuth: async () => login(), signInWithOtp: async () => ({ error: null }),
    signOut: async () => { db.session = null; save(); listeners.forEach((f) => f('SIGNED_OUT', null)); }
  },
  from: (t) => Q(t),
  rpc: async (name, a) => {
    const me = db.session?.user?.id;
    if (name === 'resumo_pontos') { const g = {}; db.points.filter((p) => (a.p_user ? p.user_id === a.p_user : p.team_id === a.p_team)).forEach((p) => { g[p.reason] = g[p.reason] || { reason: p.reason, vezes: 0, total: 0 }; g[p.reason].vezes += 1; g[p.reason].total += Number(p.amount); }); return { data: Object.values(g).sort((x, y) => y.total - x.total), error: null }; }
    if (name === 'checkin_jump') {
      const evt = db.settings?.evento; if (evt && Date.now() >= Date.parse(evt.inicio) && Date.now() <= Date.parse(evt.fim)) { db.checkins.push({ id: Date.now(), user_id: me, kind: 'evento', event_date: today(), status: 'ok' }); give(me, 10, 'presenca_evento'); save(); return { data: 'ok' }; }
      if (db.checkins.some((c) => c.user_id === me && c.kind === 'jump' && c.event_date === today())) return { data: 'ja_fez_hoje' };
      db.checkins.push({ id: Date.now(), user_id: me, kind: 'jump', event_date: today(), status: 'ok' }); give(me, 10, 'presenca_jump'); save(); return { data: 'ok' };
    }
    if (name === 'checkin_celula') { db.checkins.push({ id: Date.now(), user_id: me, kind: 'celula', event_date: today(), status: 'pendente', created_at: new Date().toISOString() }); save(); return { data: 'enviado_para_aprovacao' }; }
    if (name === 'submit_devotional') {
      const d = db.devotionals.find((x) => x.id === a.p_dev); let sc = 0; d.questions.forEach((q, i) => { if (a.p_answers[i] === q.correct) sc += 0.25; });
      if (db.devotional_answers.some((x) => x.user_id === me && x.devotional_id === d.id)) return { error: { message: 'ja' } };
      db.devotional_answers.push({ user_id: me, devotional_id: d.id, score: sc }); if (sc) give(me, sc, 'devocional'); save(); return { data: sc };
    }
    if (name === 'sou_lider_equipe') return { data: db.souLider ? db.profiles.find((p) => p.id === me).team_id : null, error: null };
    if (name === 'trocas_da_equipe') { const eq = db.profiles.find((p) => p.id === me).team_id; return { data: db.profiles.filter((p) => p.team_id === eq && p.id !== me).map((p) => { const t = db.pedidos_troca.find((x) => x.user_id === p.id); return { id: p.id, nome: p.full_name, inscrito: (db.inscricoes_acamp || []).some((x) => x.user_id === p.id), pedido: t?.id || null, para: t?.para, status: t?.status }; }), error: null }; }
    if (name === 'pedir_troca') { db.pedidos_troca.push({ id: Date.now(), user_id: a.p_user, de: db.profiles.find((p) => p.id === a.p_user).team_id, para: a.p_para, motivo: a.p_motivo, status: 'pendente', pedido_por: me, created_at: new Date().toISOString() }); save(); return { data: 'enviado', error: null }; }
    if (name === 'cancelar_troca') { db.pedidos_troca = db.pedidos_troca.filter((x) => x.id !== a.p_id); save(); return { data: null, error: null }; }
    if (name === 'marcar_inscricao') { const old = (db.inscricoes_acamp || []).find((x) => x.user_id === a.p_user); db.inscricoes_acamp = (db.inscricoes_acamp || []).filter((x) => x.user_id !== a.p_user); if (a.p_tipo) db.inscricoes_acamp.push({ user_id: a.p_user, tipo: a.p_tipo, pontos: a.p_promo ? { cota: 20, completa: 40 }[a.p_tipo] : old?.pontos || 0 }); save(); return { data: a.p_tipo ? 'ok' : 'tirada', error: null }; }
    if (name === 'decidir_troca') { const x = db.pedidos_troca.find((y) => y.id === a.p_id); x.status = a.p_ok ? 'ok' : 'recusado'; if (a.p_ok) db.profiles.find((p) => p.id === x.user_id).team_id = x.para; save(); return { data: 'ok', error: null }; }
    if (name === 'pedir_ajuda_checkin') { const t = db.ajuda_checkin || (db.ajuda_checkin = []); t.push({ id: Date.now(), user_id: me, kind: 'jump', event_date: today(), foto: a.p_foto, motivo: a.p_motivo, status: 'pendente', created_at: new Date().toISOString() }); save(); return { data: 'enviado', error: null }; }
    if (name === 'decidir_ajuda_checkin') { const x = db.ajuda_checkin.find((y) => y.id === a.p_id); x.status = a.p_ok ? 'ok' : 'recusado'; if (a.p_ok) { db.checkins.push({ id: Date.now(), user_id: x.user_id, kind: x.kind, event_date: x.event_date, status: 'ok' }); give(x.user_id, 10, 'presenca_jump'); } save(); return { data: 'ok', error: null }; }
    if (name === 'approve_celula') { const c = db.checkins.find((x) => x.id === a.p_checkin); if (c) { c.status = a.p_ok ? 'ok' : 'rejeitado'; if (a.p_ok) give(c.user_id, 20, 'celula'); save(); } return { data: null }; }
    const eu = db.profiles.find((x) => x.id === me);
    if (name === 'responder_escala') { const x = db.escala_pessoas.find((y) => y.escala_id === a.p_escala && y.user_id === me); x.status = a.p_vou ? 'confirmado' : 'recusado'; save(); return { data: null, error: null }; }
    const S = db.sac || (db.sac = []), eq = db.sac_equipe || (db.sac_equipe = []), sc = S.find((x) => x.chave === a?.p_chave), hh = new Date(); hh.setMinutes(0, 0, 0);
    if (name === 'sac_ativo') return { data: eq.length > 0, error: null };
    if (name === 'eh_sac') return { data: eq.includes(me), error: null };
    if (name === 'sac_quem') return { data: eq, error: null };
    if (name === 'sac_definir') { db.sac_equipe = a.p_on ? [...eq, a.p_user] : eq.filter((x) => x !== a.p_user); save(); return { data: null, error: null }; }
    if (name === 'sac_enviar') { const c = sc || { id: 'c' + (S.length + 1), num: S.length + 1, chave: a.p_chave, msgs: [] }; if (!sc) S.push(c); Object.assign(c, { espera: true, encerrada: false }); c.msgs.push({ id: Date.now(), de: 'jovem', texto: a.p_texto, hora: hh.toISOString() }); save(); return { data: null, error: null }; }
    if (name === 'sac_ler') { if (sc) { sc.nova = false; save(); } return { data: sc ? { encerrada: sc.encerrada, msgs: sc.msgs.map(({ nome, ...m }) => m) } : null, error: null }; }
    if (name === 'sac_tem_nova') return { data: Boolean(sc?.nova), error: null };
    if (name === 'sac_apagar') { db.sac = S.filter((x) => x !== sc); save(); return { data: null, error: null }; }
    if (name === 'sac_lista') return { data: S.map((c) => ({ id: c.id, num: c.num, espera: c.espera, encerrada: Boolean(c.encerrada), ultima: c.msgs.at(-1).texto, hora: c.msgs.at(-1).hora })), error: null };
    if (name === 'sac_conversa') return { data: S.find((c) => c.id === a.p_id)?.msgs || null, error: null };
    if (name === 'sac_responder') { const c = S.find((x) => x.id === a.p_id); c.msgs.push({ id: Date.now(), de: 'equipe', nome: db.profiles.find((p) => p.id === me)?.full_name, texto: a.p_texto, hora: hh.toISOString() }); c.espera = false; c.nova = true; save(); return { data: null, error: null }; }
    if (name === 'sac_encerrar') { Object.assign(S.find((x) => x.id === a.p_id), { encerrada: true, espera: false }); save(); return { data: null, error: null }; }
    const Px = (id) => db.profiles.find((x) => x.id === id), sm = db.squad_membros || (db.squad_membros = []), md = db.medalhas || (db.medalhas = []), mp = db.medalha_pessoas || (db.medalha_pessoas = []), pe = db.perfil_extra || (db.perfil_extra = {}), sqs = db.squads || (db.squads = []);
    if (/^adm_|laco/.test(name)) {
      const ap = db.adm_pontos || (db.adm_pontos = []), ce = db.adm_celulas || (db.adm_celulas = []), re = db.adm_relatos || (db.adm_relatos = []), ck = db.adm_ck || (db.adm_ck = []), la = db.lacos || (db.lacos = []), D = db.devotionals.find((x) => x.dev_date === today()), ab = db.adm_aberto === undefined ? 'jump' : db.adm_aberto;
      const dar = (u, n, m) => { if (n) ap.push({ user_id: u, amount: n, reason: m }); }; const R = (d) => { save(); return { data: JSON.parse(JSON.stringify(d ?? null)), error: null }; };
      if (name === 'lacos') return R(la); if (name === 'meu_laco') { if (!(db.inclusao || []).includes(me)) return R(null); if (a?.p_on != null) db.lacos = a.p_on ? [...la, me] : la.filter((x) => x !== me); return R(db.lacos.includes(me)); }
      if (name === 'adm_checkin') { if (ck.some((x) => x.u === me && x.d === today())) return R('ja_fez_hoje'); ck.push({ u: me, d: today(), k: ab }); dar(me, ab === 'domingo' ? 5 : 10, ab); return R('ok'); }
      if (name === 'adm_lancar') { dar(a.p_user, a.p_kind === 'jump' ? 10 : 5, a.p_kind); return R('ok'); }
      if (name === 'adm_devocional') { const n = D.questions.filter((q, i) => q.correct === a.p_answers[i]).length / D.questions.length; (db.adm_dev || (db.adm_dev = [])).push({ u: me, d: D.id, n }); dar(me, n, 'devocional'); return R(n); }
      if (name === 'adm_salvar_celula') { const v = { nome: a.p_nome, dia: a.p_dia, hora: a.p_hora, bairro: a.p_bairro, pessoas: a.p_pessoas }, c = ce.find((x) => x.lider === me); if (c) Object.assign(c, v); else ce.push({ id: Date.now(), lider: me, ...v }); return R(null); }
      if (name === 'adm_relatar_celula') { const c = ce.find((x) => x.lider === me); db.adm_relatos = [...re.filter((x) => x.c !== c.id), { id: Date.now(), c: c.id, foto: a.p_foto, presentes: a.p_presentes, visitantes: a.p_visitantes, status: 'pendente' }]; return R('enviado'); }
      if (name === 'adm_decidir_celula') { const r = re.find((x) => x.id === a.p_id), c = ce.find((x) => x.id === r.c); if (c.lider === me) return R('propria'); r.status = a.p_ok ? 'ok' : 'recusado'; if (a.p_ok) dar(c.lider, 20, 'celula'); return R('ok'); }
      const SM = db.squad_membros || (db.squad_membros = []), N = (id) => db.profiles.find((x) => x.id === id)?.full_name;
      if (name === 'adm_lider_squad') { const m = SM.find((x) => x.squad_id === a.p_squad && x.user_id === a.p_user); if (m) m.lider = a.p_on; else SM.push({ squad_id: a.p_squad, user_id: a.p_user, lider: a.p_on }); return R(null); }
      const mc = ce.find((x) => x.lider === me), mr = mc && re.find((x) => x.c === mc.id), g = {}; ap.filter((x) => x.user_id === me).forEach((x) => { g[x.reason] = g[x.reason] || { motivo: x.reason, vezes: 0, total: 0 }; g[x.reason].vezes += 1; g[x.reason].total += x.amount; });
      return R({ comeca: db.adm_comeca || '2026-12-01T00:00:00-04:00', aberto: ab, feitos: ck.filter((x) => x.u === me && x.d === today()).map((x) => x.k), devocional: D && { id: D.id, titulo: D.title, nota: (db.adm_dev || []).find((x) => x.u === me && x.d === D.id)?.n ?? null }, meus: Object.values(g),
        ranking: db.profiles.filter((p) => ['admin', 'observador'].includes(p.role) && !p.team_id && p.full_name).map((p) => ({ id: p.id, nome: p.full_name, avatar: p.avatar, pontos: ap.filter((x) => x.user_id === p.id).reduce((s, x) => s + x.amount, 0) })).sort((x, y) => y.pontos - x.pontos),
        celula: mc ? { ...mc, relato: mr || null } : null, celulas: ce.map((c) => ({ ...c, lider: N(c.lider) })), squads: (db.squads || []).map((s) => ({ ...s, lideres: SM.filter((x) => x.squad_id === s.id && x.lider).map((x) => ({ id: x.user_id, nome: N(x.user_id) })) })),
        esperando: re.filter((x) => x.status === 'pendente').map((r) => { const c = ce.find((x) => x.id === r.c); return { ...r, nome: c.nome, lider: N(c.lider), minha: c.lider === me }; }) });
    }
    if (name === 'pode_inclusao') return { data: !db.semInclusao, error: null };
    if (name === 'ver_inclusao') return { data: (db.inclusao || []).map((id) => db.profiles.find((p) => p.id === id)).map((p) => ({ id: p.id, nome: p.full_name, equipe: p.team_id, pontuou: true })), error: null };
    if (name === 'marcar_inclusao') { db.inclusao = (db.inclusao || []).filter((x) => x !== a.p_user); if (a.p_on) db.inclusao.push(a.p_user); save(); return { data: a.p_on ? 'pontuou' : 'tirado', error: null }; }
    if (name === 'lideres_equipe') return { data: db.profiles.filter((p) => pe[p.id]?.cargo === 'Líder de equipe').map((p) => ({ id: p.id, nome: p.full_name, equipe: p.team_id })), error: null };
    if (name === 'definir_lider') { const x = sm.find((y) => y.squad_id === a.p_squad && y.user_id === a.p_user); if (x) x.lider = a.p_on; save(); return { data: null, error: null }; }
    if (name === 'dar_medalha') { if (a.p_on) mp.push({ medalha_id: a.p_medalha, user_id: a.p_user, dado_por: me, em: new Date().toISOString() }); else db.medalha_pessoas = mp.filter((x) => !(x.medalha_id === a.p_medalha && x.user_id === a.p_user)); save(); return { data: null, error: null }; }
    if (name === 'devocional_liberado') return { data: ['admin', 'observador'].includes(Px(me)?.role) || db.checkins.some((c) => c.user_id === me && ['jump', 'domingo', 'evento'].includes(c.kind)), error: null };
    if (name === 'ver_convite') return { data: { ['a'.repeat(32)]: 'rene', ['b'.repeat(32)]: 'larissa', ['c'.repeat(32)]: 'helcio', ['e'.repeat(32)]: 'sac' }[a.p_codigo] || null, error: null };
    if (name === 'aceitar_convite') { const p = Px(me), q = { a: 'rene', b: 'larissa', c: 'helcio', e: 'sac' }[a.p_codigo[0]]; if (['admin', 'observador'].includes(p.role) && p.full_name) return { data: 'so_olhando', error: null }; Object.assign(p, { full_name: a.p_nome, whatsapp: a.p_whats, role: 'observador', wants_admin: true, onboarding_done: true }); pe[me] = q === 'sac' ? {} : { cargo: q, camisa: q === 'rene' ? 'apostolo' : 'pastores' }; if (q === 'sac') eq.push(me); save(); return { data: 'ok', error: null }; }
    if (name === 'minhas_camisas') { const p = Px(me); const re = pe[me]?.camisa === 'apostolo'; if (re) return { data: ['jaqueta', 'apostolo', 'newlife', 'atualizei', 'bonefull'], error: null }; return { data: [pe[me]?.camisa, p?.did_new_life && 'newlife', ...(p?.did_full ? ['atualizei', 'bonefull'] : [])].filter(Boolean), error: null }; }
    if (name === 'camisa_de') return { data: pe[a.p_user]?.camisa || null, error: null };
    if (name === 'definir_camisa') { pe[a.p_user] = { ...pe[a.p_user], camisa: a.p_camisa }; save(); return { data: null, error: null }; }
    if (name === 'definir_cargo') { pe[a.p_user] = { ...pe[a.p_user], cargo: a.p_cargo }; save(); return { data: null, error: null }; }
    if (name === 'minha_foto') { pe[me] = { ...pe[me], foto: a.p_caminho }; save(); return { data: null, error: null }; }
    if (name === 'ver_perfil') { const p = Px(a.p_id); if (!p) return { data: null, error: null }; const adm = p.role !== 'jovem' && !p.team_id; return { data: { id: p.id, nome: p.full_name, equipe: p.team_id || null, avatar: p.avatar || {}, adm, pontos: db.points.filter((x) => x.user_id === p.id).reduce((s, x) => s + Number(x.amount), 0), cargo: pe[p.id]?.cargo || null, foto: pe[p.id]?.foto || null, lider_celula: Boolean(p.is_cell_leader), escondido: false, squads: sm.filter((x) => x.user_id === p.id).map((x) => ({ ...sqs.find((s) => s.id === x.squad_id), lider: Boolean(x.lider) })), medalhas: mp.filter((x) => x.user_id === p.id).map((x) => ({ ...md.find((d) => d.id === x.medalha_id), em: x.em, por: Px(x.dado_por)?.full_name })) }, error: null }; }
    if (name === 'quem_faz') return { data: { adm: db.profiles.filter((p) => ['admin', 'observador'].includes(p.role) && !p.team_id && p.full_name).map((p) => ({ id: p.id, nome: p.full_name, cargo: pe[p.id]?.cargo, foto: pe[p.id]?.foto, avatar: p.avatar })), squads: sqs.map((s) => ({ ...s, pessoas: sm.filter((x) => x.squad_id === s.id).length, lideres: sm.filter((x) => x.squad_id === s.id && x.lider).map((x) => ({ id: x.user_id, nome: Px(x.user_id)?.full_name })) })) }, error: null };
    if (name === 'meus_squads') return { data: sm.filter((x) => x.user_id === me && x.lider).map((x) => { const s = sqs.find((y) => y.id === x.squad_id), ds = md.filter((d) => d.squad_id === s.id); return { ...s, medalhas: ds, pessoas: sm.filter((y) => y.squad_id === s.id && y.user_id !== me).map((y) => ({ id: y.user_id, nome: Px(y.user_id).full_name, equipe: Px(y.user_id).team_id, tem: mp.filter((z) => z.user_id === y.user_id && ds.some((d) => d.id === z.medalha_id)).map((z) => z.medalha_id) })) }; }), error: null };
    if (name === 'pode_auditar') return { data: true, error: null };
    if (name === 'assinar_termos') { const id = (Date.now() - new Date(a.p_nasc)) / 31557600000; if (id < 12) return { error: { message: 'menor_de_12' } }; Object.assign(eu, { full_name: a.p_nome, birth_date: a.p_nasc, aut_status: id < 18 ? 'pendente' : 'ok', aut_prazo: id < 18 ? new Date(Date.now() + 7 * 864e5).toISOString() : null, aut_religioso: a.p_religioso, aut_checkin: a.p_checkin, guardian: a.p_resp }); save(); return { data: { status: eu.aut_status }, error: null }; }
    if (name === 'meu_link_responsavel') return { data: '11111111-1111-4111-8111-111111111111', error: null };
    if (name === 'ver_autorizacao') { const m = db.profiles.find((x) => x.aut_status === 'pendente'); return { data: m ? { nome: m.full_name.split(' ')[0], religioso: m.aut_religioso, checkin: m.aut_checkin } : null, error: null }; }
    if (name === 'autorizar_menor') { const m = db.profiles.find((x) => x.aut_status === 'pendente'); Object.assign(m, { aut_status: 'ok', aut_religioso: m.aut_religioso && a.p_religioso, aut_checkin: a.p_checkin }); save(); return { data: null, error: null }; }
    if (name === 'autorizar_checkin') { eu.aut_checkin = true; save(); return { data: null, error: null }; }
    if (name === 'lancar_extra') { const V = { extra_grito: 50, extra_organizacao: 30, extra_pontualidade: 10, extra_espirito: 50, extra_limpeza: 50, extra_surpresa: 50, pen_atraso: -20, pen_arbitragem: -50, pen_linguagem: -20, pen_trapaca: -100, pen_escalacao: -50 }; db.points.push({ id: Date.now(), user_id: null, team_id: a.p_team, amount: V[a.p_chave], reason: a.p_chave, ref_id: 'extra', created_at: new Date().toISOString() }); save(); return { data: 1, error: null }; }
    if (name === 'apagar_extra') { db.points = db.points.filter((x) => x.id !== a.p_id); save(); return { data: null, error: null }; }
    if (name === 'score_prova') { db.points.push({ id: Date.now(), user_id: null, team_id: a.p_team, amount: a.p_amount, reason: 'prova', created_at: new Date().toISOString() }); save(); return { data: null }; }
    return { data: null };
  },
  functions: { invoke: async () => ({ data: { demo: true } }) },
  storage: { from: () => ({ upload: async (p, b) => { (window.__fotos = window.__fotos || {})[p] = URL.createObjectURL(b); return { data: { path: p }, error: null }; }, createSignedUrls: async (ps) => ({ data: ps.map((p) => ({ path: p, signedUrl: window.__fotos?.[p] || (/^img\//.test(p) ? p : null) })) }), createSignedUrl: async (p) => ({ data: { signedUrl: window.__fotos?.[p] || (/^img\//.test(p) ? p : null) } }) }) }
};
function login() {
  const id = 'me-' + uid();
  const adm = localStorage.getItem('jh_adm') === '1';
  db.profiles.push({ id, full_name: adm ? 'Admin Jump House' : '', whatsapp: adm ? '92900000000' : undefined, wants_admin: adm, role: localStorage.getItem('jh_cv') ? 'jovem' : 'admin', invite_code: Math.random().toString(36).slice(2, 10), avatar: {}, onboarding_done: false, is_cell_leader: false });
  db.session = { user: { id, email: 'demo@jumphouse.app' } }; save(); setTimeout(fire, 0);
  return { data: {}, error: null };
}
