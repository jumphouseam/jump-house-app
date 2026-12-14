import React, { useEffect, useRef, useState } from 'react';
// Câmera ao vivo: não abre a galeria. Devolve um Blob JPEG.
export default function Camera({ onShot, label = 'TIRAR FOTO', facing = 'user' }) {
  const v = useRef(null); const [err, setErr] = useState(''); const [stream, setStream] = useState(null);
  useEffect(() => {
    let s; navigator.mediaDevices?.getUserMedia({ video: { facingMode: facing, width: 720, height: 720 }, audio: false })
      .then((st) => { s = st; setStream(st); if (v.current) v.current.srcObject = st; })
      .catch(() => setErr('Libere o acesso à câmera nas configurações do celular pra continuar.'));
    return () => s && s.getTracks().forEach((t) => t.stop());
  }, [facing]);
  const shoot = () => {
    const el = v.current; if (!el) return; const size = Math.min(el.videoWidth, el.videoHeight);
    const c = document.createElement('canvas'); c.width = 640; c.height = 640;
    const ctx = c.getContext('2d'); ctx.translate(640, 0); ctx.scale(-1, 1);
    ctx.drawImage(el, (el.videoWidth - size) / 2, (el.videoHeight - size) / 2, size, size, 0, 0, 640, 640);
    c.toBlob((b) => { stream && stream.getTracks().forEach((t) => t.stop()); onShot(b, c.toDataURL('image/jpeg', 0.7)); }, 'image/jpeg', 0.82);
  };
  return (
    <div className="stack" style={{ alignItems: 'center' }}>
      <div style={{ width: 260, height: 260, borderRadius: '50%', overflow: 'hidden', border: '4px solid #F5F04E', boxShadow: '0 0 0 10px rgba(245,240,78,.12)', background: '#2A0B52' }}>
        <video ref={v} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
      </div>
      {err ? <p className="muted" style={{ textAlign: 'center' }}>{err}</p> : <button className="btn" onClick={shoot} disabled={!stream}>{label}</button>}
    </div>
  );
}
