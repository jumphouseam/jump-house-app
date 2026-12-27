import { useOcupado } from '../lib/atualiza.js';
import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { TEAMS } from '../lib/data.js';
import Camera from '../components/Camera.jsx';
import EscolheBairro from '../components/EscolheBairro.jsx';
import { Caixa, Assina, assinou, VERSAO, Lgpd } from '../components/Assinatura.jsx';
import { noPrazo } from '../lib/prazo.js';
import LinksTermos from '../components/Termos.jsx';
import Confetti from '../components/Confetti.jsx';

const YN = ({ v, set }) => (
  <div className="row">
    <button className={'chip' + (v === true ? ' on' : '')} style={{ flex: 1 }} onClick={() => set(true)}>Sim</button>
    <button className={'chip' + (v === false ? ' on' : '')} style={{ flex: 1 }} onClick={() => set(false)}>Não</button>
  </div>
);
const TEMPOS = ['Menos de 1 mês', 'Menos de 3 meses', 'Menos de 6 meses', '1 a 2 anos', 'Mais de 2 anos'];
const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export default function Cadastro() {
  useOcupado();
  const { user, profile, refresh } = useAuth();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ full_name: profile?.full_name || '', whatsapp: '', birth: '', bairro: '', celula: '', lider: '', disc: '', nl: null, full: null, wantLeader: null, inCell: null, leadsCell: null, cellBairro: '', cellSince: '', cellDay: '', respNome: '', respZap: '', terms: false, sexo: '', autRel: false, autCk: false, ass: '' });
  const [inv, setInv] = useState(null); const [code, setCode] = useState(localStorage.getItem('jh_convite') || ''); const [inviter, setInviter] = useState(null);
  const [team, setTeam] = useState(null); const [counts, setCounts] = useState({}); const [selfie, setSelfie] = useState(null); const [saving, setSaving] = useState(false); const [err, setErr] = useState('');
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v?.target ? v.target.value : v }));

  useEffect(() => { if (code) setInv(true); }, []);
  useEffect(() => {
    const c = code.trim().toLowerCase().split('/').pop();
    if (!c || c.length < 6) { setInviter(null); return; }
    supabase.from('profiles_public').select('id, full_name, team_id').eq('invite_code', c).maybeSingle().then(({ data }) => setInviter(data && data.id !== user.id ? data : null));
  }, [code, user.id]);
  useEffect(() => { supabase.from('profiles_public').select('team_id').then(({ data }) => { const c = {}; (data || []).forEach((p) => { if (p.team_id) c[p.team_id] = (c[p.team_id] || 0) + 1; }); setCounts(c); }); }, []);

  const isMinor = useMemo(() => { const m = f.birth.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (!m) return false; const d = new Date(+m[3], +m[2] - 1, +m[1]); return (Date.now() - d) / 31557600000 < 18; }, [f.birth]);
  const menor12 = useMemo(() => { const m = f.birth.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (!m) return false; const n = new Date(); return new Date(+m[3] + 12, +m[2] - 1, +m[1]) > n; }, [f.birth]);
  const adm = localStorage.getItem('jh_adm') === '1';
  const vip = !adm && localStorage.getItem('jh_vip') === 'helcio';
  const lid = !adm && !vip && localStorage.getItem('jh_vip') === 'lider';
  const conv = !adm && !vip && !lid && inv === true && inviter;
  const finalTeam = conv ? inviter.team_id : team;
  const ok = profile?.aut_status === 'ok' || noPrazo(profile); const rel = profile?.aut_religioso;
  const fe = rel ? ['celula', 'caminhada'].concat(f.wantLeader ? ['lider'] : []) : [];
  const resto = ['whats'].concat(!vip && !lid ? ['convite'] : [], ['sexo', 'bairro', 'foto', 'equipe'], vip ? ['boss'] : lid ? ['bemlider'] : [], fe);
  // Primeiro a assinatura. O resto dos dados só é pedido depois que ela vale (e, se for menor, depois do responsável).
  const steps = adm ? ['nome', 'whats', 'foto', 'termos'] : ok ? resto : ['nome', 'nasc', 'termos'];
  const cur = steps[Math.min(step, steps.length - 1)];
  const canNext = {
    nome: f.full_name.trim().split(' ').length >= 2, whats: f.whatsapp.replace(/\D/g, '').length >= 10, convite: inv === false || (inv === true && inviter),
    nasc: (() => { const m = f.birth.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (!m) return false; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getDate() === +m[1] && +m[2] < 13 && +m[3] > 1920 && d < new Date(); })(), sexo: Boolean(f.sexo), bairro: f.bairro.trim().length > 1, foto: Boolean(selfie), equipe: Boolean(finalTeam),
    boss: true, bemlider: true, celula: f.inCell === false || (f.inCell === true && f.disc.trim().length > 1), caminhada: f.nl !== null && f.full !== null && f.wantLeader !== null, lider: f.leadsCell === false || (f.leadsCell === true && f.cellBairro && f.cellSince && f.cellDay),
    termos: f.terms && (adm || (f.autRel && f.autCk)) && assinou(f.ass, f.full_name) && !(menor12 && !adm) && (adm || !isMinor || (f.respNome.trim().length > 2 && f.respZap.replace(/\D/g, '').length >= 10))
  }[cur];

  const save = async () => {
    setSaving(true); setErr('');
    try {
      if (!adm && !ok) {
        const [d, m, y] = f.birth.split('/');
        const { error } = await supabase.rpc('assinar_termos', { p_nome: f.full_name.trim(), p_nasc: `${y}-${m}-${d}`, p_religioso: f.autRel, p_checkin: f.autCk, p_versao: VERSAO, p_resp: isMinor ? `${f.respNome.trim()} · ${f.respZap.trim()}` : null });
        if (error) throw error; await refresh(); setStep(0); setSaving(false); window.scrollTo(0, 0); return;
      }
      let selfie_path = null;
      if (selfie) { const p = `${user.id}/perfil-${Date.now()}.jpg`; const up = await supabase.storage.from('selfies').upload(p, selfie.blob, { contentType: 'image/jpeg' }); if (!up.error) selfie_path = p; }
      if (adm) {
        const { error } = await supabase.from('profiles').update({ full_name: f.full_name.trim(), whatsapp: f.whatsapp, wants_admin: true, selfie_path, onboarding_done: true }).eq('id', user.id);
        if (error) throw error; const s = await supabase.rpc('assinar_sigilo', { p_nome: f.full_name.trim(), p_versao: VERSAO }); if (s.error) throw s.error; await refresh(); return;
      }
      const { error } = await supabase.from('profiles').update({
        whatsapp: f.whatsapp, sexo: f.sexo, bairro: f.bairro.trim(), team_id: finalTeam,
        invited_by: conv ? inviter.id : null, vip: vip ? 'pastor' : lid ? 'lider' : null, celula: null, in_cell: f.inCell, lider_celula_nome: f.inCell ? f.disc.trim() : null, discipulador: f.inCell ? f.disc.trim() : null, leads_cell: f.wantLeader ? f.leadsCell : null,
        did_new_life: f.nl, did_full: f.full, wants_cell_leader: f.wantLeader, cell_bairro: f.wantLeader && f.leadsCell ? f.cellBairro : null, cell_since: f.wantLeader && f.leadsCell ? f.cellSince : null, cell_day: f.wantLeader && f.leadsCell ? f.cellDay : null,
        selfie_path
      }).eq('id', user.id);
      if (error) throw error;
      localStorage.removeItem('jh_convite'); localStorage.removeItem('jh_vip');
      supabase.functions?.invoke(lid ? 'boas-vindas-lider' : 'boas-vindas').catch(() => {});
      await refresh();
    } catch (e) { setErr('Não conseguimos salvar. Confere a internet e tenta de novo.'); setSaving(false); }
  };
  const next = () => (step === steps.length - 1 ? save() : setStep(step + 1));
  const T = finalTeam && TEAMS[finalTeam];

  return (
    <div className="screen plain" style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      <div className="row" style={{ marginBottom: 22 }}>
        <button aria-label="Voltar" onClick={() => setStep(Math.max(0, step - 1))} style={{ width: 44, height: 44, borderRadius: 14, border: '1px solid rgba(200,170,255,.3)', background: 'rgba(18,8,42,.5)', color: '#fff' }}>‹</button>
        <div className="bar" style={{ flex: 1, height: 8 }}><div style={{ width: `${((step + 1) / steps.length) * 100}%`, background: 'linear-gradient(90deg,#F5F04E,#B8F03A)', transition: 'width .4s', animation: 'none' }} /></div>
      </div>
      <div className="stack fade" key={cur} style={{ flex: 1 }}>
        {cur === 'nome' && <><span className="tag kick">{adm ? 'Acesso da administração' : vip ? 'Convite especial 👑' : lid ? 'Convite especial 🔥' : 'Bora começar'}</span><h1 className="h1" style={{ fontSize: 26 }}>Como você se chama?</h1><label className="lbl" htmlFor="n">Nome completo</label><input id="n" className="field" value={f.full_name} onChange={set('full_name')} placeholder="Seu nome e sobrenome" /></>}
        {cur === 'whats' && <><span className="tag kick">Contato</span><h1 className="h1" style={{ fontSize: 26 }}>Qual o seu WhatsApp?</h1><label className="lbl" htmlFor="w">É por ele que você recebe os avisos</label><input id="w" className="field" type="tel" inputMode="tel" value={f.whatsapp} onChange={set('whatsapp')} placeholder="(92) 9 0000-0000" /></>}
        {cur === 'convite' && <><span className="tag kick">Convite</span><h1 className="h1" style={{ fontSize: 26 }}>Alguém te convidou?</h1><p className="muted">Se você chegou por convite, quem te chamou ganha pontos e você entra direto na equipe dela.</p>
          <div className="row"><button className={'chip' + (inv === true ? ' on' : '')} style={{ flex: 1, height: 54 }} onClick={() => setInv(true)}>Sim, fui convidado</button><button className={'chip' + (inv === false ? ' on' : '')} style={{ flex: 1, height: 54 }} onClick={() => setInv(false)}>Não</button></div>
          {inv === true && <><label className="lbl" htmlFor="cv">Cole o link ou o código de quem te convidou</label><input id="cv" className="field" value={code} onChange={(e) => setCode(e.target.value)} placeholder="jumphouse.app/c/codigo" />
            {inviter ? <div className="card row" style={{ borderColor: TEAMS[inviter.team_id]?.color }}><img src={TEAMS[inviter.team_id]?.img} alt="" style={{ height: 44 }} /><span style={{ flex: 1 }}><b>Convite encontrado!</b><br /><span className="muted">{inviter.full_name} · Equipe {TEAMS[inviter.team_id]?.name}</span></span></div>
              : code.length > 5 && <p className="muted">Não achamos esse convite. Confere o link com quem te chamou.</p>}</>}</>}
        {cur === 'nasc' && <><span className="tag kick">Sobre você</span><h1 className="h1" style={{ fontSize: 26 }}>Quando você nasceu?</h1><label className="lbl" htmlFor="b">Data de nascimento</label><input id="b" className="field" inputMode="numeric" value={f.birth} onChange={(e) => { let v = e.target.value.replace(/\D/g, '').slice(0, 8); if (v.length > 4) v = v.slice(0, 2) + '/' + v.slice(2, 4) + '/' + v.slice(4); else if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); set('birth')(v); }} placeholder="DD/MM/AAAA" /><p className="muted">No seu aniversário a Jump House inteira vai celebrar você!</p></>}
        {cur === 'sexo' && <><span className="tag kick">Sobre você</span><h1 className="h1" style={{ fontSize: 26 }}>Qual é o seu sexo?</h1><p className="muted">A gente usa pra montar as provas masculinas e femininas do Acamp. Só a administração vê.</p>
          <div className="row">{[['feminino', 'Feminino'], ['masculino', 'Masculino']].map(([v, l]) => <button key={v} aria-pressed={f.sexo === v} className={'chip' + (f.sexo === v ? ' on' : '')} style={{ flex: 1, height: 60, fontSize: 16 }} onClick={() => set('sexo')(v)}>{l}</button>)}</div></>}
        {cur === 'bairro' && <><span className="tag kick">De onde você é</span><h1 className="h1" style={{ fontSize: 26 }}>Qual o seu bairro?</h1><label className="lbl" htmlFor="ba">Só o bairro aparece no ranking</label><EscolheBairro id="ba" v={f.bairro} set={set('bairro')} /></>}
        {cur === 'foto' && <><span className="tag kick">Foto de perfil</span><h1 className="h1" style={{ fontSize: 26 }}>Sorria pra câmera!</h1>
          {selfie ? <div className="stack" style={{ alignItems: 'center' }}><img src={selfie.url} alt="Sua foto" style={{ width: 220, height: 220, borderRadius: '50%', border: '4px solid #F5F04E', objectFit: 'cover' }} /><button className="btn ghost" onClick={() => setSelfie(null)}>Tirar de novo</button></div>
            : <Camera onShot={(blob, url) => setSelfie({ blob, url })} />}
          <p className="muted" style={{ textAlign: 'center' }}>A foto é tirada na hora. Só os líderes veem; pra galera aparece o seu avatar.</p></>}
        {cur === 'equipe' && (conv ? <div className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Confetti /><span className="tag kick">Convite aceito</span><h1 className="h1 pop" style={{ fontSize: 40 }}>PARABÉNS!</h1><p className="muted" style={{ fontSize: 16, color: '#E2D6FA' }}>Você é da equipe</p>
          <div style={{ position: 'relative', height: 380, width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div aria-hidden="true" style={{ position: 'absolute', top: 30, width: 320, height: 320, borderRadius: '50%', background: `repeating-conic-gradient(${T.color}66 0deg 10deg, transparent 10deg 22deg)`, WebkitMaskImage: 'radial-gradient(circle,#000 30%,transparent 70%)', maskImage: 'radial-gradient(circle,#000 30%,transparent 70%)', animation: 'jhSpin 14s linear infinite' }} />
            <img className="pop float" src={T.img} alt={`Mascote ${T.name}`} style={{ height: 340, position: 'relative', filter: 'drop-shadow(0 20px 26px rgba(0,0,0,.6))' }} />
            <img className="pop" src={T.title} alt={T.name} style={{ position: 'absolute', bottom: 20, width: 260, animationDelay: '.6s' }} />
          </div>
          <p className="card" style={{ margin: 0, padding: '10px 16px', borderRadius: 999 }}>Você chegou pelo convite de <b style={{ color: '#F5F04E' }}>{inviter.full_name}</b></p></div>
          : <><span className="tag kick">Sua equipe</span><h1 className="h1" style={{ fontSize: 26 }}>{vip ? 'Pastor, escolha a sua equipe' : lid ? 'Escolha a sua equipe' : 'Escolha seu lado'}</h1>{lid && <p className="muted" style={{ margin: 0, fontSize: 15 }}>É pra você viver o que cada jovem vai viver. Depois dessa experiência, as equipes e os pontos da liderança voltam a zero.</p>}
            <div className="grid2">{Object.values(TEAMS).map((t) => (
              <button key={t.id} onClick={() => setTeam(t.id)} aria-pressed={team === t.id} style={{ height: 160, borderRadius: 20, background: t.grad, border: team === t.id ? '3px solid #F5F04E' : '1px solid rgba(255,255,255,.18)', position: 'relative', overflow: 'hidden', padding: 0, textAlign: 'left' }}>
                <img src={t.img} alt="" style={{ position: 'absolute', right: -8, bottom: -36, height: 170 }} />
                <span style={{ position: 'absolute', left: 12, top: 10, fontFamily: 'Unbounded', fontWeight: 800, fontSize: 13, color: t.light ? '#0B2410' : '#fff' }}>{t.name.toUpperCase()}</span>
                <span style={{ position: 'absolute', left: 12, top: 30, fontFamily: 'Big Shoulders Display', fontWeight: 800, fontSize: 15, color: t.light ? '#0B2410' : '#fff' }}>{counts[t.id] || 0} membros</span>
              </button>))}</div></>)}
        {cur === 'celula' && <><span className="tag kick">Sua célula</span><h1 className="h1" style={{ fontSize: 26 }}>Sobre a sua célula</h1>
          <div className="card stack"><b>Você faz parte de uma célula?</b><YN v={f.inCell} set={set('inCell')} /></div>
          {f.inCell && <><label className="lbl" htmlFor="di">Quem é o seu líder de célula?</label><input id="di" className="field" value={f.disc} onChange={set('disc')} placeholder="Nome do seu líder" /></>}</>}
        {cur === 'caminhada' && <><span className="tag kick">Sua caminhada</span><h1 className="h1" style={{ fontSize: 26 }}>Conta pra gente</h1>
          <div className="card stack"><b>Você já participou do Atualizei New Life?</b><YN v={f.nl} set={set('nl')} /></div>
          <div className="card stack"><b>Você já participou do Atualizei Full?</b><YN v={f.full} set={set('full')} /></div>
          <div className="card stack"><b>Você é líder?</b><span className="muted">Formado na Escola de Líderes</span><YN v={f.wantLeader} set={set('wantLeader')} /></div></>}
        {cur === 'lider' && <><span className="tag kick">Para líderes</span><h1 className="h1" style={{ fontSize: 26 }}>Sua liderança</h1>
          <div className="card stack"><b>Você está fazendo célula?</b><YN v={f.leadsCell} set={set('leadsCell')} /></div>
          {f.leadsCell && <><span className="lbl">Há quanto tempo você faz célula?</span><div className="row" style={{ flexWrap: 'wrap' }}>{TEMPOS.map((t) => <button key={t} className={'chip' + (f.cellSince === t ? ' on' : '')} onClick={() => set('cellSince')(t)}>{t}</button>)}</div>
          <span className="lbl">Qual dia da semana ela acontece?</span><div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 }}>{DIAS.map((d) => <button key={d} className={'chip' + (f.cellDay === d ? ' on' : '')} style={{ padding: 0, borderRadius: 12 }} onClick={() => set('cellDay')(d)}>{d}</button>)}</div>
          <label className="lbl" htmlFor="cb">Em qual bairro é a sua célula?</label><EscolheBairro id="cb" v={f.cellBairro} set={set('cellBairro')} /></>}
          <p className="muted">Um líder da Jump House vai confirmar seu cadastro como líder.</p></>}
        {cur === 'boss' && T && <div className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Confetti /><span className="tag kick">Coordenador da rede</span>
          <h1 className="h1 pop" style={{ fontSize: 38, lineHeight: 1.05 }}>SEJA BEM-VINDO,<br /><span style={{ color: '#F5F04E' }}>BIG BOSS!</span></h1>
          <div style={{ position: 'relative', height: 330, width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div aria-hidden="true" style={{ position: 'absolute', top: 10, width: 320, height: 320, borderRadius: '50%', background: 'repeating-conic-gradient(#F5F04E55 0deg 10deg, transparent 10deg 22deg)', WebkitMaskImage: 'radial-gradient(circle,#000 30%,transparent 70%)', maskImage: 'radial-gradient(circle,#000 30%,transparent 70%)', animation: 'jhSpin 14s linear infinite' }} />
            <img className="pop float" src={T.img} alt={`Mascote ${T.name}`} style={{ height: 300, position: 'relative', filter: 'drop-shadow(0 20px 26px rgba(0,0,0,.6))' }} />
            <span className="pop" aria-hidden="true" style={{ position: 'absolute', top: -14, fontSize: 64, animationDelay: '.4s' }}>👑</span>
            <img className="pop" src={T.title} alt={T.name} style={{ position: 'absolute', bottom: 0, width: 240, animationDelay: '.6s' }} />
          </div>
          <p className="card" style={{ margin: 0, padding: '12px 18px', borderRadius: 20 }}>A rede tá completa agora. <b style={{ color: '#F5F04E' }}>Equipe {T.name}</b> ganhou o reforço mais forte do Acamp Games.</p></div>}
        {cur === 'bemlider' && T && <div className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Confetti /><span className="tag kick" style={{ alignSelf: 'center' }}>Liderança da rede</span>
          <h1 className="h1 pop" style={{ fontSize: 36, lineHeight: 1.05 }}>BORA, {f.full_name.trim().split(' ')[0]}!<br /><span style={{ color: '#F5F04E' }}>A REDE CONTA COM VOCÊ</span></h1>
          <div style={{ position: 'relative', height: 330, width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div aria-hidden="true" style={{ position: 'absolute', top: 10, width: 320, height: 320, borderRadius: '50%', background: `repeating-conic-gradient(${T.color}77 0deg 10deg, transparent 10deg 22deg)`, WebkitMaskImage: 'radial-gradient(circle,#000 30%,transparent 70%)', maskImage: 'radial-gradient(circle,#000 30%,transparent 70%)', animation: 'jhSpin 14s linear infinite' }} />
            <img className="pop float" src={T.img} alt={`Mascote ${T.name}`} style={{ height: 290, position: 'relative' }} />
            <img className="pop" src={T.title} alt={T.name} style={{ position: 'absolute', bottom: 0, width: 230, animationDelay: '.6s' }} />
          </div>
          <p className="card" style={{ margin: 0, padding: '12px 18px', borderRadius: 20 }}>Você influencia essa geração, e por isso está vendo tudo antes de todo mundo. Hoje você sente <b style={{ color: '#F5F04E' }}>o que cada jovem vai viver</b>.</p></div>}
        {cur === 'termos' && adm && <><span className="tag kick">Termo de sigilo</span><h1 className="h1" style={{ fontSize: 26 }}>Você vai ver dados dos jovens</h1>
          <div className="card"><ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, lineHeight: 1.6 }}>{['Uso os dados só nas atividades da Jump House', 'Não envio prints, fotos, telefones nem planilhas pra quem não tem autorização', 'Não empresto meu acesso nem passo meu código', 'Não procuro menores em particular pra assuntos fora da minha função', 'Aviso no mesmo dia se eu perder o celular ou notar um acesso estranho'].map((x) => <li key={x}>{x}</li>)}</ul></div>
          <Caixa v={f.terms} set={set('terms')} t="Li e me comprometo" obrig>Meu acesso só é liberado depois que um administrador geral aprovar.</Caixa>
          {Assina({ v: f.ass, set: set('ass'), nome: f.full_name.trim() })}</>}
        {cur === 'termos' && !adm && <><span className="tag kick">Termos e privacidade</span><h1 className="h1" style={{ fontSize: 26 }}>Antes de continuar, lê e assina</h1>
          {menor12 ? <p className="card" style={{ fontSize: 16, lineHeight: 1.6 }}>O app é pra quem tem 12 anos ou mais. Fala com a liderança da Jump House: você continua muito bem-vindo nos encontros!</p> : <>
          <p style={{ margin: 0, fontSize: 16 }}>Toque pra ler: <LinksTermos meio=" · " /></p>
          <Lgpd />
          <Caixa v={f.terms} set={set('terms')} t="Li e aceito os Termos e a Política" obrig>Inclui a minha foto de cadastro, que só a administração vê.</Caixa>
          <Caixa v={f.autRel} set={set('autRel')} t="Autorizo os dados da minha caminhada na igreja" obrig>Célula, líder, New Life e Full. A lei trata como dado religioso, por isso a autorização é separada.</Caixa>
          <Caixa v={f.autCk} set={set('autCk')} t="Autorizo a selfie e a localização no check-in" obrig>Só na hora de marcar presença, pra confirmar que você está na igreja.</Caixa>
          {isMinor && <div className="card stack"><b>Seu responsável</b><span className="muted">Você tem menos de 18 anos, então seu pai, sua mãe ou seu responsável também precisa assinar. Você já entra hoje e tem 7 dias pra isso. O link pra mandar no WhatsApp fica na tela inicial.</span>
            <label className="lbl" htmlFor="rn">Nome do responsável</label><input id="rn" className="field" autoComplete="off" value={f.respNome} onChange={set('respNome')} placeholder="Nome e sobrenome" />
            <label className="lbl" htmlFor="rz">WhatsApp do responsável</label><input id="rz" className="field" type="tel" inputMode="tel" autoComplete="off" value={f.respZap} onChange={set('respZap')} placeholder="(92) 9 0000-0000" /></div>}
          {Assina({ v: f.ass, set: set('ass'), nome: f.full_name.trim() })}</>}</>}
          {err && <p role="alert" style={{ color: '#ffb0b0' }}>{err}</p>}
      </div>
      <button className="btn" style={{ marginTop: 20 }} disabled={!canNext || saving} onClick={next}>{saving ? 'SALVANDO...' : cur === 'termos' ? (adm ? 'ASSINAR E PEDIR ACESSO' : 'ASSINAR E CONTINUAR') : step === steps.length - 1 && cur !== 'equipe' && cur !== 'boss' && cur !== 'bemlider' ? 'FINALIZAR CADASTRO' : cur === 'equipe' && conv ? `BORA, ${T.name.toUpperCase()}!` : cur === 'boss' ? 'BORA, PASTOR!' : cur === 'bemlider' ? 'TÔ DENTRO!' : 'CONTINUAR'}</button>
    </div>
  );
}
