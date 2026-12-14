import React from 'react';
const C = ['#F5F04E', '#F39A1E', '#F4EEDC', '#B8F03A', '#7A28D2'];
export default function Confetti({ n = 14 }) {
  return <>{Array.from({ length: n }).map((_, i) => <span key={i} className="conf" aria-hidden="true" style={{ left: `${(i * 37) % 100}%`, background: C[i % 5], animationDelay: `${(i * 0.27) % 3}s` }} />)}</>;
}
