import React, { useEffect, useRef } from 'react';
import AvatarScene from '../lib/AvatarScene.js';
const DEF = { skin: 3, hair: 'franja', hairColor: 1, eyes: 'brilho', eyeColor: 0, mouth: 'sorriso', barba: 'sem', sardas: false, pants: 0, shoe: 0, sole: 0 };
export default function Boneco({ avatar, nome, T }) {
  const cv = useRef(null);
  useEffect(() => { const a = new AvatarScene(cv.current, { ...DEF, ...(avatar || {}), acc: avatar?.acc || {}, nome: (nome || '').split(' ')[0] }, T, 390, 270); return () => a.dispose(); }, []);
  return <canvas ref={cv} role="img" aria-label={`Avatar de ${nome}`} style={{ width: '100%', height: '100%', display: 'block' }} />;
}
