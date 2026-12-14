import * as THREE from 'three';
// Avatar 3D da Jump House (three.js). Uso: const a = new AvatarScene(canvas, estado, equipe); a.set(estado); a.dispose();
export default class AvatarScene {
  constructor(canvas, state, team, w = 390, h = 350) {
    this.cv = canvas; this.state = state; this.w = w; this.h = h;
    this.tc = parseInt(team.color.slice(1), 16); this.tcs = team.color;
    const c = new THREE.Color(team.color); c.multiplyScalar(0.8); this.tcd = c.getHex();
    this.mascot = team.img; this.teamName = team.name; this.rotY = -0.35; this.drag = null;
    this.init();
  }
  set(state) { this.state = state; this.rebuild(); }
  dispose() { this.dead = true; if (this.raf) cancelAnimationFrame(this.raf); if (this.r) this.r.dispose(); }
  init() {
    const T = this.T = THREE;
    if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    const r = this.r = new T.WebGLRenderer({ canvas: this.cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(this.w, this.h, false);
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.2;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const sc = this.sc = new T.Scene();
    const cam = this.cam = new T.PerspectiveCamera(26, this.w / this.h, 0.1, 100);
    cam.position.set(0, 1.6, 9.2); cam.lookAt(0, 1.42, 0);
    sc.add(new T.HemisphereLight(0xfff6ec, 0x3a1a6a, 0.85));
    const key = new T.DirectionalLight(0xfff0e0, 1.7); key.position.set(2.5, 6, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; sc.add(key);
    const fill = new T.DirectionalLight(0xffe7c4, 0.5); fill.position.set(-4, 2, 5); sc.add(fill);
    const rim = new T.DirectionalLight(0xb48cff, 2.0); rim.position.set(-4, 4, -5); sc.add(rim);
    const rim2 = new T.DirectionalLight(0xf5f04e, 0.9); rim2.position.set(4, 3, -4); sc.add(rim2);
    const disc = new T.Mesh(new T.CylinderGeometry(1.1, 1.2, 0.14, 64), new T.MeshStandardMaterial({ color: 0x2a0b52, roughness: 0.35, metalness: 0.3 }));
    disc.position.y = -0.07; disc.receiveShadow = true; sc.add(disc);
    const ring = new T.Mesh(new T.TorusGeometry(1.15, 0.03, 12, 80), new T.MeshBasicMaterial({ color: this.tc }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.005; sc.add(ring);
    this.root = new T.Group(); sc.add(this.root);
    this.body = new T.Group(); this.root.add(this.body);
    this.parts = new T.Group(); this.root.add(this.parts);
    this.buildBody(); this.rebuild();
    const loop = (t) => {
      if (this.dead) return;
      if (!this.drag) this.rotY += 0.004;
      if (this.extraG) this.extraG.rotation.y = t / 1500;
      this.root.rotation.y = this.rotY;
      this.root.position.y = Math.sin(t / 700) * 0.025;
      if (this.headG) this.headG.rotation.z = Math.sin(t / 1300) * 0.04;
      if (this.eyeG) { const b = (t % 4200) < 130; this.eyeG.scale.y = b ? 0.1 : 1; }
      r.render(sc, cam); this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  m(c, o) { return new this.T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0, sheen: 0 }, o || {})); }
  fab(c) { const col = new this.T.Color(c); return this.m(c, { roughness: 0.82, sheen: 0.5, sheenRoughness: 0.5, sheenColor: col.clone().lerp(new this.T.Color(0xffffff), 0.35) }); }
  add(geo, mat, x, y, z, g) { const o = new this.T.Mesh(geo, mat); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  buildBody() {
    const T = this.T, B = this.body, A = (g, m, x, y, z) => this.add(g, m, x, y, z, B);
    this.skinM = this.m(0xc98b5e, { roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.6 });
    const team = this.fab(this.tc), teamD = this.fab(this.tcd), pants = this.pantsM = this.fab(0x231a3a), white = this.shoeM = this.m(0xf7f3ea, { roughness: 0.45 }), sole = this.soleM = this.m(0x2a0b52, { roughness: 0.5 }), acc = this.m(0xf5f04e, { roughness: 0.4 }), cord = this.m(0xf4eedc, { roughness: 0.5 });
    [-1, 1].forEach((s) => {
      const so = A(new T.CapsuleGeometry(0.16, 0.26, 8, 20), sole, 0.21 * s, 0.07, 0.07); so.rotation.x = Math.PI / 2; so.scale.set(1.12, 1, 0.55);
      const up = A(new T.CapsuleGeometry(0.15, 0.2, 8, 20), white, 0.21 * s, 0.17, 0.05); up.rotation.x = Math.PI / 2; up.scale.set(1, 1, 0.85);
      A(new T.TorusGeometry(0.15, 0.025, 8, 24), acc, 0.21 * s, 0.13, 0.02).rotation.y = Math.PI / 2;
      A(new T.SphereGeometry(0.11, 16, 16), white, 0.21 * s, 0.25, -0.02).scale.set(1, 0.7, 1);
      A(new T.CapsuleGeometry(0.14, 0.4, 8, 18), pants, 0.2 * s, 0.56, 0).scale.set(1.05, 1, 1);
      A(new T.TorusGeometry(0.12, 0.035, 8, 20), pants, 0.2 * s, 0.32, 0).rotation.x = Math.PI / 2;
      A(new T.SphereGeometry(0.17, 20, 20), team, 0.42 * s, 1.5, 0);
      const sl = A(new T.CapsuleGeometry(0.12, 0.4, 8, 18), team, 0.52 * s, 1.2, 0.02); sl.rotation.z = 0.2 * s;
      const cf = A(new T.TorusGeometry(0.1, 0.035, 8, 20), teamD, 0.585 * s, 0.94, 0.03); cf.rotation.x = Math.PI / 2; cf.rotation.y = 0.2 * s;
      A(new T.SphereGeometry(0.1, 20, 20), this.skinM, 0.6 * s, 0.84, 0.04).scale.set(0.9, 1.1, 0.8);
      A(new T.CylinderGeometry(0.012, 0.012, 0.24, 8), cord, 0.08 * s, 1.47, 0.31);
      A(new T.SphereGeometry(0.022, 8, 8), cord, 0.08 * s, 1.34, 0.31);
    });
    A(new T.CapsuleGeometry(0.3, 0.16, 8, 24), pants, 0, 0.88, 0).scale.set(1.2, 1, 0.85);
    A(new T.CapsuleGeometry(0.37, 0.36, 10, 32), team, 0, 1.27, 0).scale.set(1.1, 1, 0.82);
    A(new T.CylinderGeometry(0.41, 0.41, 0.12, 32), teamD, 0, 0.98, 0).scale.set(1.0, 1, 0.8);
    A(new T.BoxGeometry(0.44, 0.17, 0.06), teamD, 0, 1.1, 0.29);
    this.teamM = team;
    this.badgeTex = this.makeBadge(); const bdg = A(new T.PlaneGeometry(0.3, 0.3), new T.MeshStandardMaterial({ map: this.badgeTex, transparent: true, roughness: 0.7 }), 0, 1.3, 0.318); bdg.castShadow = false;
    this.nameCv = document.createElement('canvas'); this.nameCv.width = 512; this.nameCv.height = 200; this.nameTex = new T.CanvasTexture(this.nameCv); this.nameTex.encoding = T.sRGBEncoding;
    const nm = A(new T.PlaneGeometry(0.56, 0.22), new T.MeshStandardMaterial({ map: this.nameTex, transparent: true, roughness: 0.7 }), 0, 1.38, -0.315); nm.rotation.y = Math.PI; nm.castShadow = false;
    const hood = A(new T.TorusGeometry(0.26, 0.11, 12, 28), team, 0, 1.64, -0.08); hood.rotation.x = 1.25; hood.scale.set(1.1, 1, 0.9);
    A(new T.CylinderGeometry(0.14, 0.15, 0.2, 20), this.skinM, 0, 1.72, 0);
    const H = this.headG = new T.Group(); H.position.set(0, 2.28, 0); B.add(H);
    const head = this.add(new T.SphereGeometry(0.68, 64, 64), this.skinM, 0, 0, 0, H); head.scale.set(1, 0.95, 0.95);
    this.add(new T.SphereGeometry(0.1, 16, 16), this.skinM, 0, -0.42, 0.22, H).scale.set(2.6, 1, 1.6);
    [-1, 1].forEach((s) => this.add(new T.SphereGeometry(0.12, 16, 16), this.skinM, 0.66 * s, -0.04, -0.02, H).scale.set(0.6, 1, 0.9));
    this.add(new T.SphereGeometry(0.05, 16, 16), this.skinM, 0, -0.13, 0.64, H).scale.set(1.2, 0.8, 1);
  }
  rebuild() {
    const T = this.T, st = this.state, H = this.headG;
    if (this.extraG) { this.root.remove(this.extraG); }
    [this.hairG, this.eyeG, this.accG, this.faceG].forEach((g) => { if (g) { H.remove(g); g.traverse((c) => { if (c.geometry) c.geometry.dispose(); }); } });
    this.drawName((st.nome || 'SEU NOME').toUpperCase()); const ac0 = st.acc; this.teamM.color.set(ac0.ouro ? '#E8B83A' : this.tcs); this.teamM.metalness = ac0.ouro ? 0.45 : 0; this.teamM.roughness = ac0.ouro ? 0.35 : 0.82;
    this.skinM.color.set(this.SK[st.skin]); this.pantsM.color.set(this.PC[st.pants]); this.shoeM.color.set(ac0.neon ? '#B8F03A' : this.SC[st.shoe]); this.shoeM.emissive = new T.Color(ac0.neon ? 0x4a7a00 : 0x000000); this.soleM.color.set(this.SO[st.sole]);
    const hm = this.m(this.HC[st.hairColor], { roughness: 0.55, sheen: 1, sheenRoughness: 0.35, sheenColor: new T.Color(0xffffff) });
    const G = this.hairG = new T.Group(); H.add(G);
    const A = (g, mt, x, y, z) => this.add(g, mt || hm, x, y, z, G);
    const cap = (r, cut, tilt) => { const c = A(new T.SphereGeometry(r, 64, 40, 0, Math.PI * 2, 0, Math.PI * (cut || 0.6)), hm, 0, 0.02, -0.02); c.rotation.x = tilt ?? -0.62; return c; };
    const bang = (len, r) => { const b = A(new T.SphereGeometry(r || 0.735, 64, 24, Math.PI * 0.06, Math.PI * 0.88, 0, Math.PI * len), hm, 0, 0.02, 0); b.scale.set(1, 0.97, 0.97); return b; };
    const lock = (x, y, z, rx, rz, len, w) => { const c = A(new T.CapsuleGeometry(0.09, len, 8, 16), hm, x, y, z); c.rotation.x = rx; c.rotation.z = rz; c.scale.set(w || 1.4, 1, 0.55); return c; };
    const bumps = (n, base, rad, prot, yMin, skipFront) => { for (let i = 0; i < n; i++) { const yy = 1 - (i + 0.5) / n * (1 - yMin), a = i * 2.39996; const rr = Math.sqrt(Math.max(0, 1 - yy * yy)); const x = Math.cos(a) * rr * base, y = yy * base, z = Math.sin(a) * rr * base; if (skipFront && z > 0.3 && y < 0.38) continue; const b = A(new T.SphereGeometry(rad, 16, 12), hm, x * prot, y * prot + 0.02, z * prot - 0.03); b.scale.set(1, 0.85, 1); } };
    const hs = st.hair;
    if (hs === 'curto') { cap(0.715, 0.58); bang(0.3, 0.73); }
    if (hs === 'franja') { cap(0.72, 0.6); bang(0.43, 0.74); [-1, 1].forEach((s) => lock(0.66 * s, -0.08, 0.15, 0.1, 0.12 * s, 0.3, 1.2)); }
    if (hs === 'espetado') { cap(0.715, 0.58); bang(0.32, 0.725); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const c = A(new T.ConeGeometry(0.16, 0.42, 12), hm, Math.cos(a) * 0.42, 0.6 - Math.max(0, Math.sin(a)) * 0.08, Math.sin(a) * 0.38 - 0.05); c.rotation.z = -Math.cos(a) * 0.9; c.rotation.x = Math.sin(a) * 0.9; } }
    if (hs === 'raspado') { const sh = cap(0.69, 0.58); sh.material = this.m(this.HC[st.hairColor], { roughness: 1 }); }
    if (hs === 'cacheado') { cap(0.71, 0.6); bang(0.3, 0.72); bumps(90, 0.7, 0.19, 0.93, -0.25, true); }
    if (hs === 'blackpower') { cap(0.72, 0.6); const b = A(new T.SphereGeometry(0.94, 48, 40), hm, 0, 0.36, -0.3); b.scale.set(1.08, 0.94, 0.9); bang(0.3, 0.74); for (let i = 0; i < 110; i++) { const yy = 1 - (i + 0.5) / 110 * 1.75, a = i * 2.39996, rr = Math.sqrt(Math.max(0, 1 - yy * yy)); const x = Math.cos(a) * rr * 0.98, y = 0.36 + yy * 0.86, z = Math.sin(a) * rr * 0.83 - 0.3; if (z > 0.15 && y < 0.6) continue; A(new T.SphereGeometry(0.2, 12, 10), hm, x * 0.95, 0.36 + (y - 0.36) * 0.95, -0.3 + (z + 0.3) * 0.95); } }
    if (hs === 'longo') { cap(0.73, 0.6); bang(0.36, 0.74); const bk = A(new T.CapsuleGeometry(0.58, 0.8, 8, 32), hm, 0, -0.55, -0.26); bk.scale.set(1.12, 1, 0.48); [-1, 1].forEach((s) => lock(0.6 * s, -0.42, 0.1, 0.05, 0.06 * s, 0.85, 1.5)); }
    if (hs === 'chanel') { cap(0.74, 0.62); bang(0.42, 0.75); const bk = A(new T.SphereGeometry(0.79, 48, 32, Math.PI * 0.9, Math.PI * 1.2, Math.PI * 0.3, Math.PI * 0.38), hm, 0, 0.02, -0.03); [-1, 1].forEach((s) => lock(0.66 * s, -0.22, 0.12, 0.05, 0.04 * s, 0.32, 1.7)); }
    if (hs === 'rabo') { cap(0.72, 0.6, -0.4); bang(0.33, 0.73); A(new T.TorusGeometry(0.11, 0.045, 10, 20), this.m(this.tc), 0, 0.48, -0.56).rotation.x = 0.7; const pt = A(new T.CapsuleGeometry(0.16, 0.55, 10, 20), hm, 0, 0.12, -0.82); pt.rotation.x = 0.4; pt.scale.set(1, 1, 0.85); }
    if (hs === 'coque') { cap(0.72, 0.6, -0.4); bang(0.33, 0.73); A(new T.SphereGeometry(0.29, 32, 32), hm, 0, 0.72, -0.24); A(new T.TorusGeometry(0.17, 0.05, 10, 24), this.m(this.tc), 0, 0.52, -0.19).rotation.x = 1.2; }
    if (hs === 'trancas') { cap(0.73, 0.6); bang(0.3, 0.74); for (let i = 0; i < 13; i++) { const a = Math.PI * 0.05 + (i / 12) * Math.PI * 0.9; const x = Math.cos(a) * 0.62, z = -Math.sin(a) * 0.56 + 0.06; for (let k = 0; k < 8; k++) A(new T.SphereGeometry(0.065, 10, 10), hm, x * (1 + k * 0.015), -0.12 - k * 0.11, z - k * 0.01); } }
    if (hs === 'moicano') { const sh = cap(0.695, 0.58); sh.material = this.m(this.HC[st.hairColor], { roughness: 1 }); sh.material.color.lerp(this.skinM.color, 0.45); for (let i = 0; i < 7; i++) { const th = 0.45 - i * 0.34; const c = A(new T.ConeGeometry(0.14, 0.44, 16), hm, 0, Math.cos(th) * 0.74 + 0.04, Math.sin(th) * 0.74 - 0.04); c.rotation.x = th; } }
    const F = this.faceG = new T.Group(); H.add(F);
    const fa = (g, mt, x, y, z) => this.add(g, mt, x, y, z, F);
    const lip = this.m(0x7a2e2e, { roughness: 0.4 }), tongue = this.m(0xe0607a, { roughness: 0.4 }), dark = this.m(0x3a1414, { roughness: 0.5 });
    if (st.mouth === 'sorriso') { const mo = fa(new T.TorusGeometry(0.07, 0.018, 8, 20, Math.PI), lip, 0, -0.24, 0.6); mo.rotation.z = Math.PI; mo.rotation.x = -0.2; }
    if (st.mouth === 'risada') { const mo = fa(new T.SphereGeometry(0.1, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), dark, 0, -0.22, 0.585); mo.scale.set(1.1, 1, 0.5); fa(new T.SphereGeometry(0.05, 12, 12), tongue, 0, -0.29, 0.6).scale.set(1.2, 0.6, 0.6); }
    if (st.mouth === 'neutro') { const mo = fa(new T.CapsuleGeometry(0.014, 0.09, 4, 8), lip, 0, -0.25, 0.6); mo.rotation.z = Math.PI / 2; }
    if (st.mouth === 'lingua') { const mo = fa(new T.TorusGeometry(0.07, 0.018, 8, 20, Math.PI), lip, 0, -0.24, 0.6); mo.rotation.z = Math.PI; fa(new T.SphereGeometry(0.045, 12, 12), tongue, 0.02, -0.31, 0.6).scale.set(1, 1.2, 0.5); }
    if (st.blush) { const bl = new T.MeshStandardMaterial({ color: 0xff7a8a, transparent: true, opacity: 0.35, roughness: 1 }); [-1, 1].forEach((s) => fa(new T.SphereGeometry(0.085, 12, 12), bl, 0.37 * s, -0.17, 0.53).scale.z = 0.3); }
    if (st.sardas) { const fm = this.m(0x8a4a2a, { roughness: 1 }); [[-0.3, -0.1], [-0.22, -0.14], [-0.36, -0.16], [0.3, -0.1], [0.22, -0.14], [0.36, -0.16], [-0.27, -0.2], [0.27, -0.2]].forEach(([x, y]) => fa(new T.SphereGeometry(0.012, 6, 6), fm, x, y, 0.6 - Math.abs(x) * 0.25)); }
    const bm = this.m(this.HC[st.hairColor], { roughness: 0.9 });
    if (st.barba === 'bigode') { [-1, 1].forEach((s) => { const b = fa(new T.CapsuleGeometry(0.03, 0.1, 4, 8), bm, 0.06 * s, -0.19, 0.615); b.rotation.z = Math.PI / 2 + 0.25 * s; }); }
    if (st.barba === 'cavanhaque') { fa(new T.SphereGeometry(0.07, 12, 12), bm, 0, -0.36, 0.56).scale.set(1, 1.2, 0.5); [-1, 1].forEach((s) => { const b = fa(new T.CapsuleGeometry(0.025, 0.08, 4, 8), bm, 0.06 * s, -0.19, 0.615); b.rotation.z = Math.PI / 2 + 0.25 * s; }); }
    if (st.barba === 'curta' || st.barba === 'cheia') { const k = st.barba === 'cheia' ? 1.07 : 1.025; const bd = fa(new T.SphereGeometry(0.68 * k, 48, 24, 0, Math.PI, Math.PI * 0.66, Math.PI * 0.3), bm, 0, 0, 0); bd.scale.set(1, 0.95, 0.95); [-1, 1].forEach((s2) => { const sb = fa(new T.CapsuleGeometry(0.05, 0.2, 4, 8), bm, 0.6 * s2, -0.12, 0.18); sb.rotation.x = 0.2; }); if (st.barba === 'cheia') fa(new T.SphereGeometry(0.17, 16, 16), bm, 0, -0.52, 0.4).scale.set(1.5, 1, 0.8); }
    const E = this.eyeG = new T.Group(); E.position.set(0, -0.02, 0.56); H.add(E);
    const wh = this.m(0xffffff, { roughness: 0.15, clearcoat: 1 }), iris = this.m(this.EC[st.eyeColor], { roughness: 0.2, clearcoat: 1 }), dk = this.m(0x120a0a, { roughness: 0.3 }), shine = new T.MeshBasicMaterial({ color: 0xffffff }), lash = this.m(0x1a1010, { roughness: 0.6 });
    [-1, 1].forEach((s) => {
      const x = 0.25 * s, ey = st.eyes;
      if (ey === 'feliz') { this.add(new T.TorusGeometry(0.1, 0.028, 8, 20, Math.PI), lash, x, 0, 0.04, E); }
      else {
        const sy = ey === 'serio' ? 0.75 : 1.18, k = ey === 'brilho' ? 1.15 : 1;
        this.add(new T.SphereGeometry(0.17 * k, 32, 32), wh, x, 0, 0, E).scale.set(1, sy, 0.42);
        this.add(new T.SphereGeometry(0.125 * k, 32, 32), iris, x, -0.01, 0.035, E).scale.set(1, sy * 0.95, 0.4);
        this.add(new T.SphereGeometry(0.062 * k, 20, 20), dk, x, -0.01, 0.065, E).scale.set(1, sy * 0.95, 0.4);
        this.add(new T.SphereGeometry(0.04 * k, 12, 12), shine, x + 0.045 * s * 0 + 0.045, 0.06, 0.09, E).scale.z = 0.4;
        this.add(new T.SphereGeometry(0.018 * k, 10, 10), shine, x - 0.04, -0.06, 0.09, E).scale.z = 0.4;
        const lid = this.add(new T.TorusGeometry(0.17 * k, 0.03, 8, 24, Math.PI), lash, x, 0.0, 0.02, E); lid.scale.set(1, sy, 1);
        if (ey === 'serio') lid.rotation.z = -0.15 * s;
        if (ey === 'brilho') { const l = this.add(new T.ConeGeometry(0.03, 0.09, 8), lash, x + 0.17 * k * s, 0.12, 0.02, E); l.rotation.z = -1.1 * s; }
      }
      const br = this.add(new T.CapsuleGeometry(0.022, 0.14, 4, 8), hm, x, ey === 'serio' ? 0.2 : 0.27, 0.03, E);
      br.rotation.z = Math.PI / 2 + (ey === 'serio' ? -0.3 * s : 0.12 * s);
    });
    const C = this.accG = new T.Group(); H.add(C); const ac = st.acc;
    const B = (g, mt, x, y, z) => this.add(g, mt, x, y, z, C);
    const tm = this.fab(this.tc), dkm = this.m(0x1d1530, { roughness: 0.5 });
    if (ac.bone) { const c = B(new T.SphereGeometry(0.75, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), tm, 0, 0.12, -0.02); c.rotation.x = -0.15; const br = B(new T.CylinderGeometry(0.5, 0.5, 0.04, 32, 1, false, -Math.PI / 2, Math.PI), dkm, 0, 0.3, 0.5); br.rotation.x = 0.12; br.scale.z = 1.15; B(new T.SphereGeometry(0.06, 12, 12), dkm, 0, 0.87, -0.1); }
    if (ac.gorro) { const g = B(new T.SphereGeometry(0.77, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.48), tm, 0, 0.05, -0.04); g.rotation.x = -0.2; const fb = B(new T.TorusGeometry(0.72, 0.1, 12, 48), this.fab(this.tcd), 0, 0.1, 0.02); fb.rotation.x = Math.PI / 2 - 0.2; B(new T.SphereGeometry(0.16, 16, 16), this.fab(0xf4eedc), 0, 0.85, -0.18); }
    if (ac.faixa) { const f = B(new T.TorusGeometry(0.7, 0.07, 10, 48), tm, 0, 0.3, -0.02); f.rotation.x = Math.PI / 2 - 0.35; f.scale.set(1, 1, 0.6); }
    if (ac.fone) { const hb = B(new T.TorusGeometry(0.74, 0.05, 10, 40, Math.PI), dkm, 0, 0.02, -0.02); [-1, 1].forEach((s) => { const cup = B(new T.CylinderGeometry(0.18, 0.18, 0.12, 24), this.m(0xf5f04e, { roughness: 0.3 }), 0.72 * s, -0.04, -0.02); cup.rotation.z = Math.PI / 2; }); }
    if (ac.oculos || ac.escuro) { const fr = ac.escuro ? dkm : this.m(0x8a5a2b, { roughness: 0.3 }); const lens = ac.escuro ? new T.MeshPhysicalMaterial({ color: 0x140a20, roughness: 0.05, metalness: 0.4, clearcoat: 1 }) : new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0 }); [-1, 1].forEach((s) => { B(new T.TorusGeometry(0.19, 0.025, 8, 28), fr, 0.25 * s, -0.02, 0.66); B(new T.CircleGeometry(0.18, 28), lens, 0.25 * s, -0.02, 0.665); const arm = B(new T.CylinderGeometry(0.015, 0.015, 0.5, 6), fr, 0.44 * s, 0, 0.4); arm.rotation.x = Math.PI / 2; }); B(new T.BoxGeometry(0.1, 0.025, 0.025), fr, 0, 0.02, 0.67); }
    const gold = this.m(0xf2c230, { roughness: 0.2, metalness: 0.9, clearcoat: 1 }), gem = this.m(0xe0402f, { roughness: 0.05, clearcoat: 1 });
    if (ac.coroa) { const cr = new T.Group(); cr.position.set(0, 0.68, -0.05); cr.rotation.x = -0.15; C.add(cr); this.add(new T.CylinderGeometry(0.36, 0.33, 0.16, 32, 1, true), gold, 0, 0, 0, cr).material.side = T.DoubleSide; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; this.add(new T.ConeGeometry(0.07, 0.2, 12), gold, Math.cos(a) * 0.34, 0.17, Math.sin(a) * 0.32, cr); this.add(new T.SphereGeometry(0.035, 10, 10), gold, Math.cos(a) * 0.34, 0.28, Math.sin(a) * 0.32, cr); this.add(new T.SphereGeometry(0.035, 10, 10), gem, Math.cos(a + 0.5) * 0.36, 0, Math.sin(a + 0.5) * 0.34, cr); } }
    const X = this.extraG = new T.Group(); this.root.add(X);
    if (ac.aura) { const am = new T.MeshBasicMaterial({ color: 0xf5f04e, transparent: true, opacity: 0.85 }); const r1 = this.add(new T.TorusGeometry(1.0, 0.025, 8, 80), am, 0, 0.25, 0, X); r1.rotation.x = Math.PI / 2; const r2 = this.add(new T.TorusGeometry(0.75, 0.02, 8, 80), am, 0, 2.95, 0, X); r2.rotation.x = Math.PI / 2; const glow = this.add(new T.SphereGeometry(1.25, 32, 32), new T.MeshBasicMaterial({ color: 0xf5f04e, transparent: true, opacity: 0.09, depthWrite: false }), 0, 1.5, 0, X); glow.scale.set(0.95, 1.35, 0.95); glow.castShadow = false; for (let i = 0; i < 14; i++) { const a = i * 2.4; this.add(new T.SphereGeometry(0.03, 8, 8), am, Math.cos(a) * 0.95, 0.4 + (i / 14) * 2.4, Math.sin(a) * 0.95, X).castShadow = false; } }
    if (ac.trofeu) { const tg = new T.Group(); tg.position.set(0.78, 0.95, 0.12); X.add(tg); const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(0.06 + Math.sin(t * Math.PI * 0.5) * 0.16, t * 0.3)); } this.add(new T.LatheGeometry(pts, 32), gold, 0, 0.18, 0, tg).material.side = T.DoubleSide; this.add(new T.CylinderGeometry(0.03, 0.03, 0.14, 12), gold, 0, 0.11, 0, tg); this.add(new T.CylinderGeometry(0.1, 0.12, 0.06, 24), gold, 0, 0.02, 0, tg); [-1, 1].forEach((s2) => { const h = this.add(new T.TorusGeometry(0.07, 0.018, 8, 16, Math.PI), gold, 0.2 * s2, 0.36, 0, tg); h.rotation.z = -Math.PI / 2 * s2; }); }
  }
  makeBadge() {
    const T = this.T, cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const ctx = cv.getContext('2d');
    const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    const draw = (img) => { ctx.clearRect(0, 0, 256, 256); ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.fillStyle = '#2A0B52'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#F5F04E'; ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(128, 128, 112, 0, Math.PI * 2); ctx.clip(); if (img) { const h = 300, w = img.width * h / img.height; ctx.drawImage(img, 128 - w / 2 + 10, 22, w, h); } ctx.restore(); tex.needsUpdate = true; };
    draw(null); const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => draw(img); img.src = this.mascot;
    return tex;
  }
  drawName(nome) {
    const ctx = this.nameCv.getContext('2d'); ctx.clearRect(0, 0, 512, 200);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    let fs = 96; ctx.font = '900 ' + fs + 'px Unbounded, Arial Black, sans-serif'; while (ctx.measureText(nome).width > 470 && fs > 40) { fs -= 4; ctx.font = '900 ' + fs + 'px Unbounded, Arial Black, sans-serif'; }
    ctx.lineWidth = 14; ctx.strokeStyle = '#2A0B52'; ctx.strokeText(nome, 256, 82); ctx.fillStyle = '#F5F04E'; ctx.fillText(nome, 256, 82);
    ctx.font = '800 40px Arial, sans-serif'; ctx.fillStyle = '#2A0B52'; ctx.fillText('EQUIPE ' + this.teamName.toUpperCase(), 256, 166);
    this.nameTex.needsUpdate = true;
  }
  get SK() { return ['#FBE2CF', '#F3D2B8', '#EBC09D', '#DDA77E', '#C98B5E', '#B47548', '#9A5F38', '#7E4A2A', '#653920', '#4D2A17', '#3B1F11', '#F0C9A8']; }
  get HC() { return ['#14100E', '#3A2418', '#5C3A22', '#8A5A2B', '#B98547', '#E2C27A', '#C4472B', '#E7E3DC', '#6B3FD0', '#2E6BE0']; }
  get PC() { return ['#231A3A', '#141414', '#3B4A6B', '#6B7A8F', '#D9CBB0', '#4E5B31', '#5A3A22', '#F4EEDC']; }
  get SC() { return ['#F7F3EA', '#141414', '#F5F04E', '#5B16A0', '#E0402F', '#2E6BE0', '#7DB043', this.tcs]; }
  get SO() { return ['#2A0B52', '#F7F3EA', '#141414', '#F5F04E', '#E0402F', this.tcs]; }
  get EC() { return ['#4A2C1A', '#6E4421', '#2F6FD6', '#3C8F4A', '#7A4FD0', '#7D8A99', '#C9952E']; }
}
