import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
// Foto da administração. Sem foto, aparece a inicial.
export default function FotoPerfil({ foto, nome, t = 56 }) {
  const [u, setU] = useState(null);
  useEffect(() => { let v = true; setU(null); if (foto) supabase.storage.from('perfil').createSignedUrl(foto, 3600).then(({ data }) => v && setU(data?.signedUrl || null)); return () => { v = false; }; }, [foto]);
  return <span style={{ width: t, height: t, flexShrink: 0, borderRadius: '50%', overflow: 'hidden', border: '2px solid #F5F04E', background: 'linear-gradient(160deg,#7A28D2,#2A0B52)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Unbounded', fontWeight: 900, fontSize: t * 0.4, color: '#F5F04E' }}>{u ? <img src={u} alt={`Foto de ${nome}`} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} /> : <span aria-hidden="true">{(nome || '?')[0]}</span>}</span>;
}
// Diminui a foto no próprio celular antes de enviar
export const encolher = (arq, lado = 900) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => { const k = Math.min(1, lado / Math.min(i.width, i.height)), l = Math.min(i.width, i.height), c = document.createElement('canvas'); c.width = c.height = Math.round(l * k); c.getContext('2d').drawImage(i, (i.width - l) / 2, (i.height - l) / 3, l, l, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); c.toBlob((b) => (b ? ok(b) : erro(new Error('foto'))), 'image/jpeg', 0.86); }; i.onerror = () => erro(new Error('foto')); i.src = URL.createObjectURL(arq); });
export async function enviarFoto(uid, arquivo) {
  const c = `${uid}/foto-${Date.now()}.jpg`; const up = await supabase.storage.from('perfil').upload(c, await encolher(arquivo), { contentType: 'image/jpeg' }); if (up.error) throw up.error;
  const { error } = await supabase.rpc('minha_foto', { p_caminho: c }); if (error) throw error;
}
