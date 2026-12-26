import React, { useEffect, useState } from 'react';
// Fotinho do avatar: desenha o boneco uma vez, guarda a imagem e solta o 3D. Um por vez, pra não pesar.
const guarda = new Map(); let fila = Promise.resolve();
const tirar = (chave, avatar, T) => { if (guarda.has(chave)) return Promise.resolve(guarda.get(chave)); const p = fila.then(async () => { if (guarda.has(chave)) return guarda.get(chave); const { default: Cena } = await import('../lib/AvatarScene.js'); const u = await Cena.foto({ skin: 3, hair: 'franja', hairColor: 1, eyes: 'brilho', eyeColor: 0, mouth: 'sorriso', barba: 'sem', sardas: false, pants: 0, shoe: 0, sole: 0, ...avatar, acc: avatar?.acc || {}, nome: '' }, T); guarda.set(chave, u); return u; }).catch(() => null); fila = p; return p; };
export default function MiniAvatar({ avatar, T, t = 64, nome }) {
  const chave = T.name + JSON.stringify(avatar || {}); const [u, setU] = useState(guarda.get(chave) || null);
  useEffect(() => { let v = true; tirar(chave, avatar, T).then((x) => v && setU(x)); return () => { v = false; }; }, [chave]);
  return <span style={{ width: t, height: t, flexShrink: 0, borderRadius: '50%', overflow: 'hidden', border: `2px solid ${T.texto}`, background: T.grad, display: 'block' }}>{u && <img className="fade" src={u} alt={nome ? `Avatar de ${nome}` : ''} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}</span>;
}
