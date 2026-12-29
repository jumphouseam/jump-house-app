import Chamada from '../components/Chamada.jsx';
import { acabou, useEventos } from '../lib/eventos.js';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { TEAMS, CAMP, REASONS, TEM_SQUADS } from '../lib/data.js';
import { useConfig, fmt, eventoAberto, eventoFuturo, hora } from '../lib/pontos.js';
import ProximoEvento from '../components/ProximoEvento.jsx';
import { VERSAO } from '../components/Assinatura.jsx';
import { MinhaEscala } from '../components/Squads.jsx';
import { GrupoDaEquipe } from '../components/Grupos.jsx';
import { BotaoSac } from './Sac.jsx';
import { AvisoResponsavel } from './Autorizar.jsx';
import { noPrazo } from '../lib/prazo.js';
import LigarAvisos from '../components/LigarAvisos.jsx';
import Nav from '../components/Nav.jsx';
import Camera from '../components/Camera.jsx';
import Confetti from '../components/Confetti.jsx';
import AjudaCheckin, { BotaoAjuda, diaDeCulto, useAjuda } from '../components/AjudaCheckin.jsx';
import PedirLocal, { pegarLocal } from '../components/PedirLocal.jsx';

const MSG = { fora_do_local_evento: 'Você precisa estar no local do encontro pra fazer esse check-in.', sem_equipe: 'Termina o cadastro e escolhe sua equipe primeiro.', fora_do_horario: 'O check-in abre no sábado, das 19h15 às 20h30, e no domingo, das 17h às 19h.', fora_do_local: 'Você precisa estar na igreja (MIR Sede) pra fazer o check-in.', local_nao_configurado: 'O local da igreja ainda não foi configurado pelos admins.', ja_fez_hoje: 'Você já fez o check-in de hoje! Bora pra cima!', sem_selfie: 'Falta a selfie.' };

export default function Home() {
  const { user, profile, previa, refresh } = useAuth(); const [pede, setPede] = useState(false); const [local, setLocal] = useState(null); const [falhas, setFalhas] = useState(0); const T = TEAMS[profile.team_id];
  const { s: cfg, p: pt } = useConfig(20000);
  const [won, setWon] = useState(0); const [feitos, setFeitos] = useState(null);
  const [now, setNow] = useState(Date.now()); const [teams, setTeams] = useState([]); const [myPts, setMyPts] = useState(0);
  const [feed, setFeed] = useState([]); const [k, setK] = useState(0); const [bdays, setBdays] = useState([]); const [dev, setDev] = useState(null); const [lib, setLib] = useState(null);
  const [ck, setCk] = useState(null); const [msg, setMsg] = useState(''); const [party, setParty] = useState(false); const [copied, setCopied] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); const f = setInterval(() => setK((x) => x + 1), 3400); return () => { clearInterval(t); clearInterval(f); }; }, []);
  // Check-in feito hoje: trava o botão, e a câmera nem abre de novo. O dia é o de Manaus.
  const hoje = new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
  useEffect(() => {
    if (previa) { setFeitos([]); return; }
    supabase.from('checkins').select('kind').eq('user_id', user.id).eq('event_date', hoje).in('kind', ['jump', 'evento', 'domingo']).then(({ data }) => setFeitos((data || []).map((c) => c.kind)));
  }, [user.id, hoje, previa]);
  // O devocional abre depois do primeiro check-in num culto.
  useEffect(() => { supabase.rpc('devocional_liberado').then(({ data, error }) => { setLib(error ? null : Boolean(data)); if (data) supabase.from('devotionals').select('id,title').eq('dev_date', hoje).maybeSingle().then(({ data: d }) => setDev(d)); }); }, [user.id, hoje, party]);
  // placar ao vivo: atualiza sozinho a cada 20 segundos
  useEffect(() => {
    const load = () => supabase.from('ranking_equipes').select('*').order('total', { ascending: false }).then(({ data }) => data && setTeams(data));
    load(); const t = setInterval(load, 20000); return () => clearInterval(t);
  }, [party]);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    supabase.from('ranking_individual').select('total').eq('id', user.id).maybeSingle().then(({ data }) => setMyPts(Number(data?.total || 0)));
    supabase.from('aniversariantes_hoje').select('*').then(({ data }) => setBdays(data || []));
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
    supabase.from('points').select('user_id,amount,reason,created_at').not('user_id', 'is', null).order('created_at', { ascending: false }).limit(15).then(async ({ data }) => {
      const ids = [...new Set((data || []).map((p) => p.user_id))]; if (!ids.length) return;
      const { data: ps } = await supabase.from('profiles_public').select('id,full_name,team_id').in('id', ids);
      const m = Object.fromEntries((ps || []).map((p) => [p.id, p]));
      setFeed((data || []).map((p) => ({ who: (m[p.user_id]?.full_name || 'Alguém').split(' ')[0], team: m[p.user_id]?.team_id, what: REASONS[p.reason] || 'ganhou pontos', pts: '+' + Number(p.amount) })));
    });
  }, [user.id]);
  const domingo = new Date(now).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/Manaus' }) === 'Sun';
  // O horário vem do banco, pra tela acompanhar quando os admins estendem.
  const hh = (t, d) => { const [h, m] = (t || d).split(':'); return Number(h) + 'h' + (m === '00' ? '' : m); };
  const sab = hh(cfg?.checkin_start, '19:15') + ' às ' + hh(cfg?.checkin_end, '20:30'); const dom = hh(cfg?.domingo_inicio, '17:00') + ' às ' + hh(cfg?.domingo_fim, '19:00');
  const foraDeHora = `O check-in abre no sábado, das ${sab}, e no domingo, das ${dom}.`;
  // Culto fora de sábado e domingo (settings.evento), como o da virada: tem dia, horário e valor próprios.
  const evAb = eventoAberto(cfg, now); const evFut = eventoFuturo(cfg, now); const ehHoje = (x) => x && new Date(x.inicio).toLocaleDateString('en-CA', { timeZone: 'America/Manaus' }) === hoje; const evHoje = evAb || (ehHoje(evFut) ? evFut : null) || (cfg?.evento && ehHoje(cfg.evento) ? cfg.evento : null);
  const cultoHoje = diaDeCulto() || Boolean(evHoje && now >= Date.parse(evHoje.inicio));
  const vale = evHoje ? pt.presenca_evento : domingo ? pt.presenca_domingo : pt.presenca_jump;
  const tipo = evHoje ? 'evento' : domingo ? 'domingo' : 'jump'; const feito = Boolean(feitos?.length); const marca = () => setFeitos((x) => [...(x || []), tipo]);
  const [ajuda, setAjuda] = useState(false); const [ped, verPed] = useAjuda(user.id, !previa && feitos !== null && !feito && cultoHoje);
  useEffect(() => { if (ped?.status === 'ok' && !feito) { marca(); setLocal(null); setWon(Number(vale)); setParty(true); setMyPts((x) => x + Number(vale)); } }, [ped?.status]);
  const diff = Math.max(0, CAMP - now); const pad = (n) => String(n).padStart(2, '0');
  const maxT = Math.max(1, ...teams.map((t) => Number(t.total)));
  const ev = feed.length ? feed[k % feed.length] : null;
  const link = `${window.location.origin}${import.meta.env.BASE_URL}c/${profile.invite_code}`;

  // Se a localização falhar, a selfie fica guardada aqui e a tela pede a permissão de novo.
  const semLocal = (tipoCk, blob) => (motivo) => { setCk(null); setFalhas((n) => n + 1); setLocal((x) => ({ motivo, blob, tipo: tipoCk, vezes: (x?.vezes || 0) + 1 })); };
  // Evento com chamada em tela cheia: uma vez por dia em cada aparelho.
  const { list: evs } = useEventos(); const [viu, setViu] = useState(false); const cha = evs?.find((x) => x.arte === 'virada' && !acabou(x));
  const kCha = cha && `jh_chamada_${cha.id}_${new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' })}`; let jaViu = false; try { jaViu = Boolean(kCha && localStorage.getItem(kCha)); } catch (e) {}
  const fechaCha = () => { try { localStorage.setItem(kCha, '1'); } catch (e) {} setViu(true); };
  const doCheckin = (blob) => {
    if (previa) { setCk(null); marca(); setWon(Number(vale)); setParty(true); return; }
    setCk('loc');
    pegarLocal(async (pos) => {
      setCk('send');
      const path = `${user.id}/checkin-${Date.now()}.jpg`;
      const up = await supabase.storage.from('selfies').upload(path, blob, { contentType: 'image/jpeg' });
      const { data, error } = await supabase.rpc('checkin_jump', { p_lat: pos.coords.latitude, p_lng: pos.coords.longitude, p_selfie: up.error ? null : path });
      setCk(null);
      if (error || data === 'sem_selfie') { semLocal('jump', blob)('erro'); return; } if (data === 'ok') { marca(); setWon(Number(vale)); setParty(true); setMyPts((x) => x + Number(vale)); } else if (data === 'fora_do_local' || data === 'fora_do_local_evento') { semLocal('jump', blob)('longe'); return; } else { if (data === 'ja_fez_hoje') marca(); setMsg(data === 'fora_do_horario' ? (evHoje ? `O check-in do ${evHoje.nome} é das ${hora(evHoje.inicio)} às ${hora(evHoje.fim)}.` : foraDeHora) : MSG[data] || data); }
      setLocal(null);
    }, semLocal('jump', blob));
  };
  const doCelula = (blob) => {
    setCk('loc');
    pegarLocal(async (pos) => {
      const path = `${user.id}/celula-${Date.now()}.jpg`;
      const up = await supabase.storage.from('selfies').upload(path, blob, { contentType: 'image/jpeg' });
      const { data } = await supabase.rpc('checkin_celula', { p_lat: pos.coords.latitude, p_lng: pos.coords.longitude, p_selfie: up.error ? null : path });
      setCk(null); setLocal(null); setMsg(data === 'enviado_para_aprovacao' ? 'Célula enviada! Assim que um líder aprovar, os pontos caem pra você.' : 'Não deu pra enviar a célula.');
    }, semLocal('cel', blob));
  };
  const share = async () => {
    if (previa) { setMsg('Na prévia o convite não é enviado. Cada jovem tem o próprio link.'); return; }
    const text = `Bora pra Jump House! Entra pelo meu convite: ${link}`;
    if (navigator.share) { try { await navigator.share({ text }); } catch (e) {} } else { await navigator.clipboard.writeText(link); setCopied(true); }
  };

  return (
    <div className="screen">
      {cha && !viu && !jaViu && !ck && !party && !local && !ajuda && <Chamada e={cha} pontos={pt.presenca_evento} link={link} janela={cfg?.evento?.nome === cha.titulo ? `das ${hora(cfg.evento.inicio)} às ${hora(cfg.evento.fim)}` : null} onSair={fechaCha} onMsg={setMsg} />}
      {msg && <div className="toast" onClick={() => setMsg('')}>{msg}</div>}
      {party && <div className="overlay" onClick={() => setParty(false)}><Confetti /><span className="tag">Check-in feito</span><h1 className="h1 pop" style={{ fontSize: 54 }}>UHUL!</h1><span className="pop" style={{ fontFamily: 'Unbounded', fontWeight: 900, fontSize: 24, color: '#F5F04E', animationDelay: '.25s' }}>ISSO É JUMP!</span><img className="pop float" src={T.img} alt="" style={{ height: 280 }} /><div className="pop" style={{ padding: '10px 18px', borderRadius: 20, background: '#F5F04E', color: '#1A0B2E', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 34, animationDelay: '.6s' }}>+{fmt(won)}</div><button className="btn" style={{ marginTop: 16 }}>BORA!</button></div>}
      {pede && <div className="overlay" role="dialog" aria-modal="true"><h2 className="h2">Selfie e localização</h2><p style={{ fontSize: 16, lineHeight: 1.5, maxWidth: 320 }}>O check-in usa uma selfie e a sua localização na hora, pra confirmar que você está no lugar. Você não autorizou isso no cadastro.</p><button className="btn" onClick={async () => { const { error } = await supabase.rpc('autorizar_checkin', { p_versao: VERSAO }); setPede(false); if (error) setMsg('Quem autoriza é o seu responsável. Fala com a liderança da Jump House.'); else { await refresh(); setCk('cam'); } }}>AUTORIZO</button><button className="btn ghost" onClick={() => setPede(false)}>Agora não</button></div>}
      {local && <PedirLocal motivo={local.motivo} vezes={local.vezes} busy={ck === 'loc' || ck === 'send'} onTentar={() => (local.tipo === 'cel' ? doCelula : doCheckin)(local.blob)} onSair={() => setLocal(null)} onAjuda={falhas > 1 && cultoHoje && local.tipo === 'jump' && ped?.status !== 'recusado' ? () => { setLocal(null); setAjuda(true); } : null} />}
      {ajuda && <AjudaCheckin uid={user.id} onSair={() => setAjuda(false)} onFim={(r) => { setAjuda(false); if (r === 'ja_fez_hoje') { marca(); setMsg(MSG.ja_fez_hoje); } else verPed(); }} />}
      {ck === 'cam' && <div className="overlay"><h2 className="h2">Selfie do check-in</h2><Camera onShot={(b) => doCheckin(b)} label="FAZER CHECK-IN" onAjuda={cultoHoje && ped?.status !== 'recusado' ? () => { setCk(null); setAjuda(true); } : null} /><button className="btn ghost" onClick={() => setCk(null)}>Cancelar</button></div>}

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <Link to="/perfil" className="row" aria-label="Abrir meu perfil" style={{ textDecoration: 'none', color: '#FFFDF6' }}>
          <span style={{ width: 48, height: 48, borderRadius: '50%', background: T.grad, border: '2px solid #F5F04E', overflow: 'hidden' }}><img src={T.img} alt="" style={{ width: 80, marginLeft: -16 }} /></span>
          <span><span className="tag" style={{ color: T.texto, fontSize: 16 }}>Equipe {T.name}</span><br /><b>Fala, {profile.full_name.split(' ')[0]}! ›</b></span>
        </Link>
        <span style={{ padding: '8px 12px', borderRadius: 999, background: '#1A0B2E', border: '1.5px solid #F5F04E', fontFamily: 'Unbounded', fontWeight: 800, fontSize: 14, color: '#F5F04E' }}>★ {myPts.toLocaleString('pt-BR')}</span>
      </div>

      {!previa && noPrazo(profile) && <AvisoResponsavel profile={profile} refresh={refresh} />}
      <BotaoSac />
      <div style={{ height: 38, marginTop: 12 }} aria-live="polite">{ev && <div key={k} className="fade row" style={{ height: 38, borderRadius: 999, background: 'rgba(20,8,40,.72)', border: '1px solid rgba(245,240,78,.35)', padding: '0 6px', gap: 10 }}><span style={{ width: 26, height: 26, borderRadius: '50%', background: TEAMS[ev.team]?.texto || '#F5F04E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12, color: '#12082A' }}>{ev.who[0]}</span><span style={{ flex: 1, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><b>{ev.who}</b> {ev.what}</span><span style={{ padding: '5px 9px', borderRadius: 999, background: '#F5F04E', color: '#12082A', fontFamily: 'Unbounded', fontWeight: 800, fontSize: 10 }}>{ev.pts}</span></div>}</div>

      <div style={{ position: 'relative', marginTop: 10, height: 250, borderRadius: 28, overflow: 'hidden', background: 'radial-gradient(110% 90% at 85% 10%, #4C8A2E 0%, #1B4A1C 38%, #2A0B52 100%)', border: '1px solid rgba(245,240,78,.35)' }}>
        <div style={{ position: 'absolute', left: 20, top: 18, maxWidth: 190 }} className="stack">
          <span className="tag" style={{ fontSize: 14 }}>Acamp Games · 19 a 21 de março</span>
          <span style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: 15, textTransform: 'uppercase' }}>A contagem regressiva já começou</span>
          <span><span style={{ fontFamily: 'Big Shoulders Display', fontWeight: 900, fontSize: 84, lineHeight: .85, color: '#F5F04E', textShadow: '0 4px 0 #5B16A0' }}>{Math.floor(diff / 864e5)}</span> <b style={{ fontFamily: 'Unbounded', color: '#F5F04E' }}>DIAS</b></span>
          <span style={{ fontFamily: 'Big Shoulders Display', fontWeight: 800, fontSize: 20 }}>{pad(Math.floor(diff / 36e5) % 24)}H {pad(Math.floor(diff / 6e4) % 60)}M {pad(Math.floor(diff / 1e3) % 60)}S</span>
        </div>
        <img className="float" src="img/pedras.webp" alt="" style={{ position: 'absolute', right: -34, bottom: -14, width: 220 }} />
      </div>

      <LigarAvisos />
      {TEM_SQUADS && !previa && <MinhaEscala uid={user.id} />}
      <GrupoDaEquipe team={profile.team_id} />
      <Link to="/acamp" className="btn purple" style={{ marginTop: 10, height: 50, fontSize: 13 }}>VER MODALIDADES E REGRAS</Link>

      {feito ? <div role="status" className="row" style={{ marginTop: 12, minHeight: 66, borderRadius: 20, padding: '0 18px', gap: 12, background: '#1F6B2E', border: '2px solid #7BE08A' }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: '#7BE08A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0E3A18" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 13l5 5L20 7" /></svg></span>
        <span><b style={{ fontFamily: 'Unbounded', fontSize: 15 }}>CHECK-IN REALIZADO</b><br /><span style={{ fontSize: 13 }}>Sua presença de hoje já tá contada</span></span></div> : <button className="btn pulse" style={{ marginTop: 12, height: 66, justifyContent: 'flex-start', padding: '0 18px' }} onClick={() => (previa || profile.aut_checkin ? setCk('cam') : setPede(true))} disabled={Boolean(ck) || feitos === null}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: '#5B16A0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F5F04E" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" /><circle cx="12" cy="12" r="3.5" /></svg></span>
        <span style={{ flex: 1, textAlign: 'left' }}>{ck === 'loc' ? 'PEGANDO LOCALIZAÇÃO...' : ck === 'send' ? 'ENVIANDO...' : 'FAZER CHECK-IN'}<br /><span style={{ fontFamily: 'Sora', fontSize: 12, fontWeight: 600, color: '#3A2A55' }}>{evHoje ? `${evHoje.nome} · das ${hora(evHoje.inicio)} às ${hora(evHoje.fim)}` : domingo ? `Culto de domingo · das ${dom}` : `Selfie + localização · Sábado, ${sab}`}</span></span><span>+{fmt(vale)}</span>
      </button>}
      {!previa && feitos !== null && !feito && cultoHoje && <BotaoAjuda a={ped} onAbrir={() => (profile.aut_checkin ? setAjuda(true) : setPede(true))} />}

      {(evHoje || evFut) && <div style={{ marginTop: 10, borderRadius: 18, padding: '12px 14px', background: 'linear-gradient(120deg,#FFFFFF,#F6E3B4)', border: '2px solid #D9A21B', color: '#3A2705' }}><div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 17 }}>{(evHoje || evFut).nome}{evHoje ? ' (hoje)' : ''}</b><b style={{ fontFamily: 'Unbounded', fontSize: 20 }}>+{fmt(pt.presenca_evento)}</b></div><span style={{ fontSize: 15, fontWeight: 600 }}>{new Date((evHoje || evFut).inicio).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Manaus' }).replace(/^./, (c) => c.toUpperCase())}<br />Check-in das {hora((evHoje || evFut).inicio)} às {hora((evHoje || evFut).fim)}</span></div>}
      <div className="grid2" style={{ marginTop: 10, gap: 8 }} aria-label="Dias de check-in">{[['Sábado', 'Jump House', sab, pt.presenca_jump, 'Sat'], ['Domingo', 'Culto', dom, pt.presenca_domingo, 'Sun']].map(([d, n, h, v, k2]) => { const e = new Date(now).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/Manaus' }) === k2; return <div key={d} style={{ borderRadius: 18, padding: '10px 12px', background: 'rgba(20,8,40,.72)', border: e ? '2px solid #F5F04E' : '1px solid rgba(201,184,240,.35)' }}><div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 15 }}>{d}{e ? ' (hoje)' : ''}</b><b style={{ color: '#F5F04E', fontSize: 16 }}>+{fmt(v)}</b></div><span className="muted" style={{ fontSize: 13 }}>{n}, {h}</span></div>; })}</div>

      {profile.is_cell_leader && <button className="btn purple" style={{ marginTop: 10 }} onClick={() => setCk('cel')} disabled={Boolean(ck)}>CÉLULA DA SEMANA REALIZADA · +{fmt(pt.celula)}</button>}
      {ck === 'cel' && <div className="overlay"><h2 className="h2">Selfie em grupo da célula</h2><Camera onShot={(b) => doCelula(b)} label="ENVIAR CÉLULA" /><button className="btn ghost" onClick={() => setCk(null)}>Cancelar</button></div>}
      {bdays.length > 0 && <div className="fade row" style={{ marginTop: 12, borderRadius: 22, padding: '12px 14px', background: 'linear-gradient(120deg,#F5F04E,#F39A1E)', color: '#1A0B2E' }}>
        <span style={{ fontSize: 30 }} aria-hidden="true">🎂</span>
        <span style={{ flex: 1 }}><span style={{ fontFamily: 'Big Shoulders Display', fontWeight: 900, fontSize: 15, letterSpacing: '.08em' }}>ANIVERSARIANTES DO DIA</span><br /><b style={{ fontSize: 14 }}>{bdays.map((b) => `${b.full_name.split(' ')[0]} (${TEAMS[b.team_id]?.name || ''})`).join(', ')}</b></span>
      </div>}

      <div className="card stack" style={{ marginTop: 12 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><span className="h2" style={{ fontSize: 14 }}>Placar das equipes</span><Link to="/ranking" className="tag" style={{ textDecoration: 'none', fontSize: 15 }}>VER TUDO ›</Link></div>
        {teams.map((t, i) => <div key={t.id} className="row"><b style={{ width: 16, fontFamily: 'Big Shoulders Display', fontSize: 18, color: '#C9B8F0' }}>{i + 1}</b><b style={{ width: 88, fontSize: 14, color: TEAMS[t.id]?.texto }}>{t.name.toUpperCase()}</b><div className="bar" style={{ flex: 1 }}><div style={{ width: `${Math.max(0, (Number(t.total) / maxT) * 100)}%`, background: TEAMS[t.id]?.texto || t.color }} /></div><b style={{ width: 52, textAlign: 'right', fontFamily: 'Big Shoulders Display', fontSize: 18 }}>{Number(t.total).toLocaleString('pt-BR')}</b></div>)}
      </div>

      <ProximoEvento />
      <Link to="/pontos" className="card row" style={{ marginTop: 12, textDecoration: 'none', color: '#FFFDF6', borderColor: 'rgba(245,240,78,.5)' }}><span style={{ fontSize: 26 }} aria-hidden="true">★</span><span style={{ flex: 1 }}><b>Como pontuar</b><br /><span className="muted" style={{ fontSize: 13 }}>Veja quanto vale cada coisa</span></span><span className="tag">VER ›</span></Link>
      <div className="grid2" style={{ marginTop: 12 }}>
        <Link to="/devocional" style={{ textDecoration: 'none', color: '#FFFDF6', borderRadius: 22, padding: 14, background: 'linear-gradient(150deg,#7A28D2,#4A1290)', minHeight: 100, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}><span className="tag" style={{ color: '#E7D9FF', fontSize: 14 }}>Devocional do dia</span><b style={{ fontSize: 14 }}>{lib === false ? '🔒 Abre depois do seu primeiro check-in' : dev?.title || 'Em breve'}</b><span style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: 11, color: '#F5F04E' }}>{lib === false ? 'VEM PRO CULTO ›' : <>LER · +{fmt(pt.devocional)} PT ›</>}</span></Link>
        {profile.vip === 'lider' ? <Link to="/avatar" style={{ textDecoration: 'none', color: '#FFFDF6', borderRadius: 22, padding: 14, background: 'rgba(20,67,28,.8)', border: '1px solid rgba(245,240,78,.4)', minHeight: 100, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}><span className="tag" style={{ fontSize: 14 }}>Seu avatar</span><b style={{ fontSize: 14 }}>Monte o seu estilo</b><span style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: 11, color: '#F5F04E' }}>CRIAR ›</span></Link> : <button onClick={share} style={{ textAlign: 'left', color: '#FFFDF6', borderRadius: 22, padding: 14, background: 'rgba(20,67,28,.8)', border: '1px solid rgba(245,240,78,.4)', minHeight: 100, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}><span className="tag" style={{ fontSize: 14 }}>Seu convite</span><b style={{ fontSize: 14 }}>{copied ? 'Link copiado!' : 'Chame sua galera'}</b><span style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: 11, color: '#F5F04E' }}>COMPARTILHAR ›</span></button>}
      </div>
      {profile.role === 'admin' && <Link to="/admin" className="btn ghost" style={{ marginTop: 12 }}>Painel de admin</Link>}
      <Link to="/jump" className="btn ghost" style={{ marginTop: 12 }}>CONHEÇA A JUMP HOUSE</Link>
      <Nav />
    </div>
  );
}
