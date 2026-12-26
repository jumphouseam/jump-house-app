import * as THREE from 'three';
// Avatar 3D da Jump House (three.js). Uso: const a = new AvatarScene(canvas, estado, equipe); a.set(estado); a.dispose();
// Camisas especiais. Quem pode usar cada uma é decidido no banco.
export const CAMISAS = {
  pastores: { nome: 'Pastores Jump', cor: '#6A1FC0', moletom: true, costas: ['PASTORES', 'JUMP'], logo: 'img/logo.png', lw: 330, ly: 60 },
  jaqueta: { nome: 'Jaqueta Atualizei', cor: '#08080A', preta: true, moletom: true, jaqueta: true, costas: ['BIG', 'BOSS'], tintaCostas: ['#F2C14A', '#F2C14A'], logo: 'img/jaqueta_a.webp' },
  apostolo: { nome: 'Atualizei Big Boss', cor: '#040405', preta: true, costas: ['BIG', 'BOSS'], grande: true, logo: 'img/camisa_atualizei.webp', lw: 800, ly: 120 },
  newlife: { nome: 'ATZ New Life', cor: '#040405', preta: true, linha: 'ATZ NEW LIFE', logo: 'img/camisa_newlife.webp', lw: 580, ly: 20 },
  atualizei: { nome: 'Atualizei', cor: '#040405', preta: true, linha: 'ATUALIZEI', logo: 'img/camisa_atualizei.webp', lw: 800, ly: 120 }
};
// Moletom dos administradores: mesmo desenho do moletom dos pastores, na cor da administração.
const MOLETOM_ADM = { cor: '#F2D52E', moletom: true, costas: ['ADM', 'JUMP'], tintaCostas: ['#3A0F78', '#3A0F78'], logo: 'img/logo.png', tinge: '#3A0F78', lw: 330, ly: 60 };
export default class AvatarScene {
  constructor(canvas, state, team, w = 390, h = 350) {
    this.cv = canvas; this.state = state; this.w = w; this.h = h;
    this.tc = parseInt(team.color.slice(1), 16); this.tcs = team.color;
    const c = new THREE.Color(team.color); c.multiplyScalar(0.8); this.tcd = c.getHex();
    this.mascot = team.img; this.teamName = team.name; this.linha = team.linha; this.rotY = -0.35; this.drag = null;
    this.init();
  }
  // Uma imagem só do rosto, sem deixar nada rodando.
  static async foto(state, team, lado = 160) {
    const cv = document.createElement('canvas'), a = new AvatarScene(cv, state, team, lado, lado); cancelAnimationFrame(a.raf); a.dead = true;
    await new Promise((ok) => setTimeout(ok, 350));
    a.cam.fov = 15; a.cam.position.set(0, 2.25, 9.2); a.cam.lookAt(0, 2.17, 0); a.cam.updateProjectionMatrix(); a.root.rotation.y = -0.3; a.root.updateMatrixWorld(true);
    if (a.corte) a.corte.copy(a.corteL).applyMatrix4(a.headG.matrixWorld);
    a.r.render(a.sc, a.cam); const u = cv.toDataURL('image/png'); a.r.dispose(); a.r.forceContextLoss(); return u;
  }
  set(state) { this.state = state; this.rebuild(); }
  dispose() { this.dead = true; if (this.raf) cancelAnimationFrame(this.raf); if (this.r) this.r.dispose(); }
  init() {
    const T = this.T = THREE;
    if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    const r = this.r = new T.WebGLRenderer({ canvas: this.cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(this.w, this.h, false);
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.NoToneMapping;
    r.localClippingEnabled = true; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const sc = this.sc = new T.Scene();
    const cam = this.cam = new T.PerspectiveCamera(26, this.w / this.h, 0.1, 100);
    cam.position.set(0, 1.6, 9.2); cam.lookAt(0, 1.42, 0);
    sc.add(new T.HemisphereLight(0xfff6ec, 0x5a3a8a, 0.62));
    const key = new T.DirectionalLight(0xfff4e8, 0.62); key.position.set(2.5, 6, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.normalBias = 0.03; sc.add(key);
    const fill = new T.DirectionalLight(0xffe7c4, 0.16); fill.position.set(-4, 2, 5); sc.add(fill);
    const rim = new T.DirectionalLight(0xb48cff, 0.7); rim.position.set(-4, 4, -5); sc.add(rim);
    const rim2 = new T.DirectionalLight(0xf5f04e, 0.3); rim2.position.set(4, 3, -4); sc.add(rim2);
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
      if (this.corte) { this.headG.updateWorldMatrix(true, false); this.corte.copy(this.corteL).applyMatrix4(this.headG.matrixWorld); }
      r.render(sc, cam); this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  m(c, o) { return new this.T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0, sheen: 0 }, o || {})); }
  fab(c) { const col = new this.T.Color(c); return this.m(c, { roughness: 0.82, sheen: 0.25, sheenRoughness: 0.6, sheenColor: col.clone().lerp(new this.T.Color(0xffffff), 0.2) }); }
  add(geo, mat, x, y, z, g) { const o = new this.T.Mesh(geo, mat); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  buildBody() {
    const T = this.T, B = this.body, A = (g, m, x, y, z) => this.add(g, m, x, y, z, B);
    const mol = this.mol = [], mlt = (o) => { mol.push(o); return o; }, det = this.det = [], dt = (o) => { det.push(o); return o; };
    this.skinM = this.m(0xc98b5e, { roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.6 });
    const team = this.fab(this.tc), teamD = this.teamDM = this.fab(this.tcd), pants = this.pantsM = this.fab(0x231a3a), white = this.shoeM = this.m(0xf7f3ea, { roughness: 0.45 }), sole = this.soleM = this.m(0x2a0b52, { roughness: 0.5 }), acc = this.m(0xf5f04e, { roughness: 0.4 }), cord = this.m(0xf4eedc, { roughness: 0.5 });
    [-1, 1].forEach((s) => {
      const so = A(new T.CapsuleGeometry(0.16, 0.26, 8, 20), sole, 0.21 * s, 0.07, 0.07); so.rotation.x = Math.PI / 2; so.scale.set(1.12, 1, 0.55);
      const up = A(new T.CapsuleGeometry(0.15, 0.2, 8, 20), white, 0.21 * s, 0.17, 0.05); up.rotation.x = Math.PI / 2; up.scale.set(1, 1, 0.85);
      A(new T.TorusGeometry(0.15, 0.025, 8, 24), acc, 0.21 * s, 0.13, 0.02).rotation.y = Math.PI / 2;
      A(new T.SphereGeometry(0.11, 16, 16), white, 0.21 * s, 0.25, -0.02).scale.set(1, 0.7, 1);
      A(new T.CapsuleGeometry(0.155, 0.42, 8, 24), pants, 0.19 * s, 0.57, 0).scale.set(1.05, 1, 1);
      A(new T.TorusGeometry(0.125, 0.045, 10, 24), pants, 0.2 * s, 0.32, 0).rotation.x = Math.PI / 2;
      A(new T.SphereGeometry(0.165, 24, 24), team, 0.385 * s, 1.475, 0);
      const sl = mlt(A(new T.CapsuleGeometry(0.135, 0.42, 10, 24), team, 0.485 * s, 1.21, 0.02)); sl.rotation.z = 0.24 * s;
      const cf = mlt(A(new T.TorusGeometry(0.1, 0.035, 8, 20), teamD, 0.585 * s, 0.94, 0.03)); cf.rotation.x = Math.PI / 2; cf.rotation.y = 0.2 * s;
      A(new T.SphereGeometry(0.1, 20, 20), this.skinM, 0.6 * s, 0.84, 0.04).scale.set(0.9, 1.1, 0.8);
      dt(A(new T.CylinderGeometry(0.012, 0.012, 0.24, 8), cord, 0.08 * s, 1.47, 0.31));
      dt(A(new T.SphereGeometry(0.022, 8, 8), cord, 0.08 * s, 1.34, 0.31));
    });
    A(new T.CapsuleGeometry(0.27, 0.12, 8, 24), pants, 0, 0.9, 0).scale.set(1.22, 0.8, 0.85);
    A(new T.CapsuleGeometry(0.37, 0.36, 10, 32), team, 0, 1.27, 0).scale.set(1.1, 1, 0.82);
    mlt(A(new T.CylinderGeometry(0.41, 0.41, 0.12, 32), teamD, 0, 0.98, 0)).scale.set(1.0, 1, 0.8);
    dt(A(new T.BoxGeometry(0.44, 0.17, 0.06), teamD, 0, 1.1, 0.29));
    this.teamM = team;
    // Manga da jaqueta: ATUALIZEI descendo pelo braço, letra por letra.
    { const g = new T.CylinderGeometry(0.1385, 0.1385, 0.5, 20, 1, true, -1.0, 1.3), t = this.mangaTex = new T.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 232, height: 765 })); t.encoding = T.sRGBEncoding; t.anisotropy = 8; const m = this.mangaM = A(g, new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6 }), -0.485, 1.2, 0.02); m.rotation.z = -0.24; m.castShadow = false; m.visible = false; }
    this.badgeTex = this.makeBadge(); const bdg = A(new T.PlaneGeometry(0.3, 0.3), new T.MeshStandardMaterial({ map: this.badgeTex, transparent: true, roughness: 0.7 }), 0, 1.3, 0.318); bdg.castShadow = false; this.bdgM = bdg;
    this.nameCv = document.createElement('canvas'); this.nameCv.width = 512; this.nameCv.height = 200; this.nameTex = new T.CanvasTexture(this.nameCv); this.nameTex.encoding = T.sRGBEncoding;
    const nm = A(new T.PlaneGeometry(0.56, 0.22), new T.MeshStandardMaterial({ map: this.nameTex, transparent: true, roughness: 0.7 }), 0, 1.38, -0.315); nm.rotation.y = Math.PI; nm.castShadow = false; this.nmM = nm;
    // Camiseta: manga curta, braço de fora, gola e estampa curva no peito.
    const cam = this.cam3 = new T.Group(); B.add(cam); const Q = (g, mt, x, y, z) => this.add(g, mt, x, y, z, cam);
    [-1, 1].forEach((s) => { const br = Q(new T.CapsuleGeometry(0.092, 0.4, 10, 22), this.skinM, 0.505 * s, 1.17, 0.02); br.rotation.z = 0.24 * s; const mg = Q(new T.CylinderGeometry(0.13, 0.168, 0.25, 28), team, 0.44 * s, 1.385, 0.01); mg.rotation.z = 0.3 * s; const bh = Q(new T.TorusGeometry(0.158, 0.014, 8, 28), team, 0.475 * s, 1.27, 0.01); bh.rotation.set(Math.PI / 2, 0.3 * s, 0); });
    Q(new T.TorusGeometry(0.17, 0.035, 10, 30), team, 0, 1.655, 0).rotation.x = Math.PI / 2 - 0.12; Q(new T.CylinderGeometry(0.413, 0.418, 0.17, 36), team, 0, 0.99, 0).scale.set(1, 1, 0.8);
    { const g = new T.PlaneGeometry(0.54, 0.4, 24, 1), ps = g.attributes.position; for (let k = 0; k < ps.count; k++) ps.setZ(k, 0.82 * Math.sqrt(Math.max(0, 0.137 - (ps.getX(k) / 1.1) ** 2)) + 0.008); g.computeVertexNormals(); this.estCv = document.createElement('canvas'); this.estCv.width = 810; this.estCv.height = 600; this.estTex = new T.CanvasTexture(this.estCv); this.estTex.encoding = T.sRGBEncoding; this.estTex.anisotropy = 8; const e = this.estM = A(g, new T.MeshStandardMaterial({ map: this.estTex, transparent: true, roughness: 0.75 }), 0, 1.27, 0); e.castShadow = false; }
    const hood = mlt(A(new T.TorusGeometry(0.26, 0.11, 12, 28), team, 0, 1.64, -0.08)); hood.rotation.x = 1.25; hood.scale.set(1.1, 1, 0.9);
    A(new T.CylinderGeometry(0.14, 0.15, 0.2, 20), this.skinM, 0, 1.72, 0);
    const H = this.headG = new T.Group(); H.position.set(0, 2.22, 0); H.scale.setScalar(0.92); B.add(H);
    const head = this.add(new T.SphereGeometry(0.68, 64, 64), this.skinM, 0, 0, 0, H); head.scale.set(1, 0.95, 0.95);
    this.add(new T.SphereGeometry(0.1, 16, 16), this.skinM, 0, -0.42, 0.22, H).scale.set(2.6, 1, 1.6);
    [-1, 1].forEach((s) => this.add(new T.SphereGeometry(0.12, 16, 16), this.skinM, 0.66 * s, -0.04, -0.02, H).scale.set(0.6, 1, 0.9));
    this.add(new T.SphereGeometry(0.05, 16, 16), this.skinM, 0, -0.13, 0.64, H).scale.set(1.2, 0.8, 1);
  }
  rebuild() {
    const T = this.T, st = this.state.acc?.bonefull || this.state.acc?.bonejump ? { ...this.state, acc: { ...this.state.acc, bone: true } } : this.state, H = this.headG;
    if (this.extraG) { this.root.remove(this.extraG); }
    [this.hairG, this.eyeG, this.accG, this.faceG].forEach((g) => { if (g) { H.remove(g); g.traverse((c) => { if (c.geometry) c.geometry.dispose(); }); } });
    const CM = CAMISAS[st.camisa] || (this.teamName === 'Administração' && !st.acc.ouro ? MOLETOM_ADM : null); const capuz = !CM || Boolean(CM.moletom); this.mol.forEach((o) => { o.visible = capuz; }); this.det.forEach((o) => { o.visible = !CM; }); this.cam3.visible = !capuz; this.estM.visible = Boolean(CM); this.estM.position.z = capuz ? 0.004 : 0; if (this.bdgM) this.bdgM.visible = !CM; this.teamDM.color.set(CM ? new T.Color(CM.cor).multiplyScalar(0.72) : st.acc.ouro ? '#D99A17' : this.tcd); this.estampa(CM); this.mangaM.visible = Boolean(CM?.jaqueta); if (CM?.jaqueta && !this.mangaOk) { this.mangaOk = true; const im = new Image(); im.onload = () => { this.mangaTex.image.getContext('2d').drawImage(im, 26, 0, 180, 765); this.mangaTex.needsUpdate = true; }; im.src = 'img/jaqueta_manga.webp'; } this.linhaCam = CM?.linha; this.CM = CM; if (this.nmM) { const e = CM?.costas ? (capuz ? 1.2 : 1.35) : 1; this.nmM.scale.set(e, e, 1); this.nmM.position.y = CM?.costas ? (capuz ? 1.25 : 1.33) : 1.38; } this.drawName((st.nome || 'SEU NOME').toUpperCase()); const ac0 = st.acc; this.teamM.color.set(CM ? CM.cor : ac0.ouro ? '#FFC93A' : this.tcs); this.teamM.metalness = ac0.ouro ? 0.22 : 0; if (this.teamM.emissive) this.teamM.emissive.set(ac0.ouro && !CM ? '#4A2C00' : '#000000'); this.teamM.roughness = CM?.preta ? 1 : ac0.ouro ? 0.35 : 0.82; [this.teamM, this.teamDM].forEach((m) => { m.sheen = CM?.preta ? 0 : 0.25; m.specularIntensity = CM?.preta ? 0.25 : 1; m.needsUpdate = true; });
    this.skinM.color.set(this.SK[st.skin]); this.pantsM.color.set(this.PC[st.pants]); this.shoeM.color.set(ac0.neon ? '#B8F03A' : this.SC[st.shoe]); this.shoeM.emissive = new T.Color(ac0.neon ? 0x4a7a00 : 0x000000); this.soleM.color.set(this.SO[st.sole]);
    const hm = this.m(this.HC[st.hairColor], { roughness: 0.62, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new T.Color(this.HC[st.hairColor]).lerp(new T.Color(0xffffff), 0.45), side: T.DoubleSide });
    const G = this.hairG = new T.Group(); H.add(G);
    const A = (g, mt, x, y, z) => this.add(g, mt || hm, x, y, z, G);
    const abs = Math.abs, PI = Math.PI, mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t)), liso = (a, b, t) => { const k = Math.min(1, Math.max(0, t)); return mix(a, b, k * k * (3 - 2 * k)); };
    // Linha do cabelo: até onde ele desce na testa, na lateral e na nuca (0 = topo, 1 = queixo).
    const linha = (f, l, n) => (a) => (abs(a) < 1.45 ? liso(f, l, (abs(a) - 0.75) / 0.6) : liso(l, n, (abs(a) - 1.75) / 0.7));
    // Casca de cabelo: nasce rente na cabeça, ganha volume e tem fios marcados.
    const casca = (lin, vol, o = {}) => {
      const { fios = 26, risco = 0.014, ponta = 0, cai = 0, mt, r0 = 0.686 } = o, U = 144, V = 36, pos = [], ix = [];
      for (let u = 0; u <= U; u++) { const a = (u / U) * PI * 2 - PI; const bico = ponta ? ponta * abs(Math.sin(a * fios / 4 + 0.5)) * (abs(a) < 1.2 || o.pontaTudo ? 1 : 0.3) : 0; const tm = (lin(a) - bico) * PI;
        for (let v = 0; v <= V; v++) { const t = v / V, th = t * tm; const fim = Math.min(1, (1 - t) / 0.16); const V0 = typeof vol === 'function' ? vol(a, t) : vol;
          const r = r0 + V0 * Math.sqrt(fim) * Math.min(1, 0.75 + 0.25 * Math.cos(th)) + risco * Math.sin(a * fios + Math.sin(th * 3) * 1.5) * Math.min(1, t * 3) * fim;
          let h = r * Math.sin(th), y = r * Math.cos(th); if (cai && th > PI / 2) { h = mix(r, r * (1 - 0.12 * cai), (th - PI / 2) / 1.2); y *= 1 + 0.35 * cai; }
          pos.push(Math.sin(a) * h, y * 0.95, Math.cos(a) * h * 0.95); } }
      for (let u = 0; u < U; u++) for (let v = 0; v < V; v++) { const p = u * (V + 1) + v, q = p + V + 1; ix.push(p, p + 1, q, q, p + 1, q + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return A(g, mt || hm, 0, 0.012, -0.008);
    };
    // Mecha que afina na ponta.
    const mecha = (pts, r, achata = 1, reta = false) => { const cu = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), N = 26, K = 14, g = new T.TubeGeometry(cu, N, 1, K), ps = g.attributes.position, v = new T.Vector3(), c = new T.Vector3();
      for (let k = 0; k <= N; k++) { const t = k / N; cu.getPointAt(t, c); const e = reta ? r * Math.min(1, Math.sqrt((1 - t) * 9 + 0.02)) : r * Math.pow(Math.sin(PI * (0.2 + 0.795 * t)), 0.75); for (let n = 0; n <= K; n++) { const q = k * (K + 1) + n; v.fromBufferAttribute(ps, q).sub(c).multiplyScalar(e); ps.setXYZ(q, c.x + v.x, c.y + v.y, c.z + v.z * achata); } }
      g.computeVertexNormals(); return A(g, hm, 0, 0, 0); };
    // Cachinhos num desenho só, pra não pesar no celular.
    const bolas = (n, R, rad, yMin, testa) => { const im = new T.InstancedMesh(new T.SphereGeometry(1, 14, 12), hm, n), d = new T.Object3D(); let q0 = 0; for (let k = 0; k < n; k++) { const y = 1 - (k + 0.5) / n * (1 - yMin), a = k * 2.39996, q = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > 0.25 && y < testa) continue; const e = rad * (0.85 + 0.3 * abs(Math.sin(k * 5.7))); d.position.set(x * R, y * R * 0.96 + 0.03, z * R * 0.95 - 0.02); d.scale.set(e, e * 0.9, e); d.updateMatrix(); im.setMatrixAt(q0++, d.matrix); } im.count = q0; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; G.add(im); };
    const tufo = (a, t) => 0.05 + 0.1 * Math.max(0, Math.cos(a)) * (1 - t * 0.5);
    const raspa = (k) => { const q = this.m(this.HC[st.hairColor], { roughness: 1, side: T.DoubleSide }); q.color.lerp(this.skinM.color, k); return q; };
    const chapeu = st.acc.bone || st.acc.gorro; const hs = st.hair;
    if (hs === 'curto') { casca(linha(0.33, 0.45, 0.66), 0.012, { risco: 0, mt: raspa(0.3) }); casca(linha(0.335, 0.33, 0.42), tufo, { fios: 22 }); if (!chapeu) [-0.34, -0.17, 0, 0.17, 0.33].forEach((x, k) => mecha([[x * 0.7, 0.62, -0.18], [x, 0.76 - abs(x) * 0.2, 0.12], [x + 0.06, 0.7 - abs(x) * 0.25, 0.42], [x + 0.14, 0.56 - abs(x) * 0.25, 0.56 - abs(x) * 0.2]], 0.135 - (k % 2) * 0.02)); }
    if (hs === 'franja') { casca(linha(0.41, 0.56, 0.72), 0.075, { fios: 24, ponta: 0.02 }); [[-0.5, 0.1], [-0.33, 0.17], [-0.14, 0.2], [0.05, 0.19], [0.23, 0.15], [0.4, 0.06]].forEach(([x, y], k) => mecha([[x * 0.5 - 0.06, chapeu ? 0.42 : 0.68, 0.2], [x * 0.85 - 0.02, 0.5, 0.5], [x + 0.03, y + 0.17, 0.655 - x * x * 0.55], [x + 0.1, y + 0.05 - (k % 2) * 0.03, 0.67 - x * x * 0.75]], 0.12, 0.8)); [-1, 1].forEach((s) => mecha([[0.5 * s, 0.4, 0.3], [0.655 * s, 0.12, 0.24], [0.67 * s, -0.1, 0.18], [0.63 * s, -0.26, 0.2]], 0.085)); }
    if (hs === 'espetado') { casca(linha(0.34, 0.46, 0.66), 0.05, { fios: 20 }); if (!chapeu) for (let k = 0; k < 26; k++) { const y = 0.98 - k * 0.022, a = k * 2.39996, q = Math.sqrt(1 - y * y); const x = Math.sin(a) * q, z = Math.cos(a) * q * 0.95; mecha([[x * 0.6, y * 0.6, z * 0.6 - 0.02], [x * 0.78, y * 0.78 + 0.02, z * 0.78], [x * 0.95 + 0.03, y * 0.9 + 0.12, z * 0.92 + 0.06]], 0.13); } }
    if (hs === 'baixinho') { casca(linha(0.33, 0.43, 0.64), 0.012, { risco: 0, mt: raspa(0.18) }); casca(linha(0.33, 0.37, 0.52), (a, t) => 0.045 + 0.06 * Math.max(0, Math.cos(a)) * (1 - t * 0.35), { fios: 34, risco: 0.012 }); if (!chapeu) [-0.36, -0.27, -0.18, -0.09, 0, 0.09, 0.18, 0.27, 0.36].forEach((x, k) => mecha([[x * 0.98, 0.45 - x * x * 0.3, 0.545 - x * x * 0.5], [x + 0.03, 0.62 - x * x * 0.5, 0.5 - x * x * 0.6], [x + 0.06, 0.72 - x * x * 0.6, 0.27], [x * 0.85 + 0.05, 0.72 - x * x * 0.5, -0.06]], 0.072 + (k % 3) * 0.007)); }
    if (hs === 'raspado') casca(linha(0.33, 0.47, 0.68), 0.01, { risco: 0, mt: raspa(0.22) });
    if (hs === 'cacheado') { casca(linha(0.33, 0.52, 0.74), 0.04, { risco: 0 }); if (chapeu) bolas(150, 0.71, 0.1, -0.5, 0.95); else bolas(210, 0.755, 0.115, -0.42, 0.46); }
    if (hs === 'blackpower') { casca(linha(0.33, 0.52, 0.74), 0.04, { risco: 0 }); if (chapeu) { bolas(420, 0.9, 0.105, -0.62, 0.95); bolas(260, 0.76, 0.1, -0.6, 0.95); } else { const g = new T.IcosahedronGeometry(0.92, 28), ps = g.attributes.position; for (let k = 0; k < ps.count; k++) { const x = ps.getX(k), y = ps.getY(k), z = ps.getZ(k), e = 1 + 0.022 * Math.sin(x * 17) * Math.sin(y * 19 + 1) * Math.sin(z * 18 + 2) + 0.012 * Math.sin(x * 41 + y * 37) * Math.sin(z * 39); ps.setXYZ(k, x * e, y * e, z * e); } g.computeVertexNormals(); A(g, this.m(this.HC[st.hairColor], { roughness: 1, flatShading: false }), 0, 0.33, -0.3).scale.set(1.06, 0.94, 0.86); } }
    const raia = () => { [-1, 1].forEach((s) => { mecha([[0.03 * s, 0.7, 0.12], [0.2 * s, 0.6, 0.45], [0.47 * s, 0.32, 0.5], [0.65 * s, 0, 0.3], [0.66 * s, -0.2, 0.2]], 0.13); mecha([[0.02 * s, 0.72, -0.05], [0.34 * s, 0.62, 0.3], [0.6 * s, 0.3, 0.32], [0.7 * s, -0.05, 0.12]], 0.14); }); };
    if (hs === 'longo') { casca(linha(0.33, 0.6, 0.78), 0.07, { fios: 24, cai: 1 }); raia(); [-1, 1].forEach((s) => { mecha([[0.56 * s, 0.25, 0.3], [0.69 * s, -0.15, 0.22], [0.64 * s, -0.6, 0.3], [0.52 * s, -1.02, 0.4]], 0.16, 0.8); mecha([[0.55 * s, 0.2, 0], [0.72 * s, -0.25, 0], [0.7 * s, -0.75, 0.05], [0.56 * s, -1.2, 0.12]], 0.2, 0.8); }); for (let k = 0; k < 6; k++) { const x = -0.5 + k * 0.2; mecha([[x * 0.8, 0.2, -0.55], [x * 1.15, -0.3, -0.66 + x * x * 0.4], [x * 1.2, -0.8, -0.58 + x * x * 0.4], [x * 0.95, -1.28 - (k % 2) * 0.06, -0.42]], 0.2, 0.7); } }
    // Liso de prancha: rente na cabeça, repartido no meio, caindo reto até a ponta.
    if (['liso', 'lisomedio', 'lisofranja'].includes(hs)) {
      const fim = hs === 'lisomedio' ? -0.66 : -1.2, pm = hm.clone(); pm.roughness = 0.4; pm.clearcoat = 0.35; pm.clearcoatRoughness = 0.35;
      casca((a) => { const q = abs(a); return hs === 'lisofranja' && q < 1.05 ? 0.415 + 0.155 * Math.pow(q / 1.05, 6) : q < 1.05 ? 0.27 + 0.3 * Math.pow(q / 1.05, 1.25) : q < 1.6 ? mix(0.57, 0.62, (q - 1.05) / 0.55) : mix(0.62, 0.72, (q - 1.6) / 0.6); }, (a, t) => { const x = Math.sin(a) * Math.sin(t * 1.1); return 0.042 - (abs(a) < 1.6 ? 0.03 * Math.exp(-x * x / 0.0012) : 0); }, { fios: 58, risco: 0.0045, mt: pm });
      const U = 200, V = 28, pos = [], ix = [];
      for (let u = 0; u <= U; u++) for (let v = 0; v <= V; v++) {
        const t = v / V, a0 = mix(1.02, 0.86, t * 1.6), a = a0 + (u / U) * (PI * 2 - 2 * a0), y = mix(0.42, fim, t);
        const R0 = liso(0.7, 0.75, (0.42 - y) / 0.36), base = y > 0 ? Math.sqrt(Math.max(0, R0 * R0 - y * y)) : mix(0.75, 0.67, -y / 1.2), borda = Math.min(1, Math.min(u, U - u) / 7), r = base * (0.955 + 0.045 * Math.sqrt(borda)) + 0.0055 * Math.sin(a * 58) + 0.0035 * Math.sin(a * 91 + 1);
        pos.push(Math.sin(a) * r, y * 0.95 + (v === V ? 0.012 * Math.sin(a * 37) : 0), Math.cos(a) * r * mix(0.95, 0.84, t));
      }
      for (let u = 0; u < U; u++) for (let v = 0; v < V; v++) { const p = u * (V + 1) + v, q = p + V + 1; ix.push(p, p + 1, q, q, p + 1, q + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); A(g, pm, 0, 0.012, -0.008);
    }
    const lista = (L, mt) => { const im = new T.InstancedMesh(new T.SphereGeometry(1, 14, 12), mt || hm, L.length), d = new T.Object3D(); L.forEach(([x, y, z, e, ey], k) => { d.position.set(x, y, z); d.scale.set(e, ey || e, e); d.updateMatrix(); im.setMatrixAt(k, d.matrix); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; G.add(im); };
    const amarra = (x, y, z, r0, rx, rz) => { const o = A(new T.TorusGeometry(r0, 0.045, 12, 26), this.m(this.tc), x, y, z); o.rotation.set(rx || 0, 0, rz || 0); };
    const fofo = (R, x, y, z, sx, sy, sz) => { const g = new T.IcosahedronGeometry(R, 22), ps = g.attributes.position; for (let k = 0; k < ps.count; k++) { const a = ps.getX(k) / R, b = ps.getY(k) / R, c = ps.getZ(k) / R, e = 1 + 0.03 * Math.sin(a * 14) * Math.sin(b * 15 + 1) * Math.sin(c * 14 + 2) + 0.014 * Math.sin(a * 33 + b * 29) * Math.sin(c * 31); ps.setXYZ(k, a * R * e, b * R * e, c * R * e); } g.computeVertexNormals(); A(g, this.m(this.HC[st.hairColor], { roughness: 1 }), x, y, z).scale.set(sx, sy, sz); };
    const lados = (k) => casca(linha(0.33, 0.46, 0.78), 0.012, { risco: 0, mt: raspa(k) });
    if (hs === 'degrade') { lados(0.5); casca(linha(0.325, 0.29, 0.36), 0.05, { fios: 18 }); for (let k = 0; k < 30; k++) { const y = 0.99 - k * 0.0125, a = k * 2.39996, q = Math.sqrt(1 - y * y), x = Math.sin(a) * q * 0.72, z = Math.cos(a) * q * 0.68; mecha([[x * 0.95, y * 0.64, z - 0.08], [x, y * 0.74, z + 0.02], [x * 1.03 + 0.02, y * 0.73 - 0.01, z + 0.15]], 0.085); } }
    if (hs === 'social') { lados(0.15); casca((a) => (a > -0.75 ? linha(0.31, 0.4, 0.45)(a) : linha(0.31, 0.31, 0.45)(a)), (a) => 0.06 + 0.05 * Math.max(0, Math.sin(a + 0.5)), { fios: 20 }); [0.6, 0.44, 0.27, 0.1, -0.08, -0.26].forEach((z, k) => mecha([[-0.34, 0.6 - Math.max(0, z - 0.2) * 0.5, z * 0.8], [-0.1, 0.77 - Math.max(0, z - 0.2) * 0.42, z], [0.24, 0.73 - Math.max(0, z - 0.2) * 0.42, z - 0.02], [0.53, 0.46 - Math.max(0, z - 0.2) * 0.2, z * 0.8 - 0.08]], 0.125 - k * 0.004)); }
    if (hs === 'topete') { lados(0.3); casca(linha(0.325, 0.31, 0.42), 0.05, { fios: 20 }); [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].forEach((x, k) => { const q = 1 - x * x * 1.6; mecha([[x * 0.95, 0.43, 0.53], [x * 1.05, 0.61, 0.6 * q + 0.06], [x, 0.8 * q + 0.03, 0.4], [x * 0.9, 0.8 * q, 0.04], [x * 0.8, 0.64, -0.36]], 0.13 + (k % 2) * 0.012); }); }
    if (hs === 'dreads') { casca(linha(0.33, 0.47, 0.66), 0.045, { fios: 16, risco: 0.02 }); for (let k = 0; k < 64; k++) { const v = (k + 0.5) / 64, a = (k * 2.39996) % (PI * 2) - PI, f = abs(a), y0 = 0.74 - v * 0.62, q0 = Math.sqrt(Math.max(0.01, 0.6 - y0 * y0)), y1 = f < 0.75 ? 0.24 + (k % 3) * 0.03 : f < 1.3 ? -0.05 - (k % 3) * 0.05 : -0.4 - (k % 4) * 0.06, R = 0.735 + (1 - v) * 0.07; if (f < 0.75 && y0 < 0.4) continue; const S = Math.sin(a), Z = Math.cos(a); mecha([[S * q0 * 0.75, y0, Z * q0 * 0.72], [S * mix(q0, R, 0.6), y0 - 0.02, Z * mix(q0, R, 0.6) * 0.95], [S * R, mix(y0, y1, 0.5), Z * R * 0.95], [Math.sin(a + 0.06) * R * 0.97, y1, Math.cos(a + 0.06) * R * 0.93]], 0.05, 1, true); } }
    if (hs === 'samurai') { lados(0.35); casca(linha(0.325, 0.36, 0.5), 0.045, { fios: 34, risco: 0.01 }); A(new T.SphereGeometry(0.2, 32, 24), hm, 0, 0.84, -0.3).scale.set(1, 0.92, 1); amarra(0, 0.69, -0.25, 0.12, 1.3); }
    if (hs === 'mullet') { casca(linha(0.335, 0.42, 0.72), tufo, { fios: 22 }); [-0.34, -0.17, 0, 0.17, 0.33].forEach((x, k) => mecha([[x * 0.6, 0.6, -0.12], [x, 0.63, 0.3], [x * 1.05 + 0.03, 0.5, 0.56 - x * x * 0.5], [x * 1.1 + 0.05, 0.34 - (k % 2) * 0.04, 0.63 - x * x * 0.6]], 0.115)); for (let k = 0; k < 9; k++) { const x = -0.48 + k * 0.12; mecha([[x * 0.9, 0.1, -0.6], [x * 1.1, -0.3, -0.7 + x * x * 0.7], [x * 1.1, -0.62, -0.62 + x * x * 0.6], [x * 1.25, -0.88 - (k % 2) * 0.06, -0.7 + x * x * 0.5]], 0.115); } }
    if (hs === 'ondulado') { casca(linha(0.33, 0.6, 0.78), 0.07, { fios: 24, cai: 1 }); raia(); for (let k = 0; k < 15; k++) { const a = 1.12 + (k / 14) * (PI * 2 - 2.24), pts = []; for (let n = 0; n < 8; n++) { const t = n / 7, o = 0.075 * Math.sin(n * 1.75 + k * 0.9) * Math.min(1, t * 2), R = mix(0.7, 0.66, t) - 0.12 * Math.max(0, 1 - t * 5) + 0.04 * Math.cos(n * 1.75 + k); pts.push([Math.sin(a) * R + Math.cos(a) * o, mix(0.25, -1.15 - (k % 3) * 0.05, t), (Math.cos(a) * R - Math.sin(a) * o) * 0.9]); } mecha(pts, 0.155, 0.85); } }
    if (hs === 'cachoslongos') { casca(linha(0.33, 0.55, 0.76), 0.04, { risco: 0 }); bolas(190, 0.755, 0.12, -0.3, 0.46); const L = []; for (let c = 0; c < 17; c++) { const a = 1.02 + (c / 16) * (PI * 2 - 2.04); for (let n = 0; n < 13; n++) { const t = n / 12, h = n * 1.35 + c, R = 0.76 + 0.05 * Math.sin(t * PI) + 0.05 * Math.cos(h); L.push([Math.sin(a) * R + Math.cos(a) * 0.05 * Math.sin(h), 0.1 - n * 0.095, (Math.cos(a) * R - Math.sin(a) * 0.05 * Math.sin(h)) * 0.92, 0.112 - t * 0.02]); } } lista(L); }
    const preso = (o = {}) => { casca(linha(o.f || 0.335, 0.47, 0.64), 0.045, { fios: 34, risco: 0.01 }); if (o.fio !== false) [-1, 1].forEach((s) => mecha([[0.42 * s, 0.42, 0.42], [0.62 * s, 0.15, 0.32], [0.66 * s, -0.12, 0.24], [0.6 * s, -0.36, 0.28]], 0.05)); };
    if (hs === 'chiquinhas') { preso(); [-1, 1].forEach((s) => { amarra(0.68 * s, 0.16, -0.12, 0.1, 0, 1.2 * s + PI / 2); [-0.09, 0, 0.09].forEach((d, k) => mecha([[0.64 * s, 0.17, -0.12 + d * 0.4], [0.88 * s, 0.14, -0.1 + d], [(0.95 - k * 0.02) * s, -0.3, -0.02 + d * 1.3], [(0.84 + k * 0.02) * s, -0.78 - abs(d), 0.06 + d]], 0.145)); }); }
    if (hs === 'puff') { preso({ fio: false }); fofo(0.5, 0, 0.92, -0.22, 1.12, 0.92, 1); amarra(0, 0.63, -0.17, 0.26, 1.35); }
    if (hs === 'trancalado') { preso(); const L = []; for (let n = 0; n < 13; n++) { const t = n / 12, e = mix(0.125, 0.07, t), x = mix(0.5, 0.44, t) + (n % 2 ? 0.045 : -0.045) * (1 - t * 0.4), y = mix(-0.22, -1.18, t), z = mix(0.02, 0.5, Math.min(1, t * 1.7)); L.push([x, y, z, e, e * 0.8]); } lista(L); mecha([[0.2, 0.25, -0.62], [0.55, 0.02, -0.42], [0.62, -0.2, -0.12], [0.5, -0.32, 0.12]], 0.17); amarra(0.44, -1.27, 0.5, 0.05, 1.5); mecha([[0.44, -1.26, 0.5], [0.44, -1.33, 0.51], [0.45, -1.4, 0.52], [0.45, -1.46, 0.53]], 0.07); }
    if (hs === 'chanel') { casca(linha(0.4, 0.72, 0.76), 0.1, { fios: 28, cai: 0.9, ponta: 0.012 }); [-0.42, -0.25, -0.08, 0.09, 0.26, 0.42].forEach((x) => mecha([[x * 0.5, chapeu ? 0.42 : 0.7, 0.2], [x * 0.85, 0.52, 0.52], [x, 0.3, 0.69 - x * x * 0.5], [x * 1.02, 0.16, 0.7 - x * x * 0.6]], 0.115, 0.8)); [-1, 1].forEach((s) => mecha([[0.5 * s, 0.4, 0.32], [0.7 * s, 0.05, 0.28], [0.73 * s, -0.25, 0.26], [0.6 * s, -0.46, 0.34]], 0.13)); }
    if (hs === 'rabo') { casca(linha(0.335, 0.47, 0.64), 0.045, { fios: 34, risco: 0.01 }); A(new T.TorusGeometry(0.115, 0.05, 12, 24), this.m(this.tc), 0, 0.42, -0.66).rotation.x = 0.6; [-0.1, 0, 0.1].forEach((x) => mecha([[x * 0.4, 0.4, -0.6], [x, 0.44, -0.92], [x * 1.6, 0, -1.02], [x * 1.3, -0.55 - abs(x), -0.84]], 0.17)); [-1, 1].forEach((s) => mecha([[0.42 * s, 0.42, 0.42], [0.62 * s, 0.15, 0.32], [0.66 * s, -0.12, 0.24], [0.6 * s, -0.36, 0.28]], 0.05)); }
    if (hs === 'coque') { casca(linha(0.335, 0.47, 0.64), 0.045, { fios: 34, risco: 0.01 }); if (!chapeu) { const g = new T.SphereGeometry(0.29, 48, 32), ps = g.attributes.position; for (let k = 0; k < ps.count; k++) { const x = ps.getX(k), y = ps.getY(k), z = ps.getZ(k), e = 1 + 0.04 * Math.sin(Math.atan2(x, z) * 5 + y * 16); ps.setXYZ(k, x * e, y * e, z * e); } g.computeVertexNormals(); A(g, hm, 0, 0.86, -0.2); A(new T.TorusGeometry(0.17, 0.05, 12, 28), this.m(this.tc), 0, 0.66, -0.16).rotation.x = 1.35; } [-1, 1].forEach((s) => mecha([[0.42 * s, 0.42, 0.42], [0.62 * s, 0.15, 0.32], [0.66 * s, -0.12, 0.24], [0.6 * s, -0.36, 0.28]], 0.05)); }
    if (hs === 'trancas') { casca(linha(0.335, 0.5, 0.7), 0.045, { fios: 14, risco: 0.028 }); for (let k = 0; k < 15; k++) { const a = 1.35 + (k / 14) * (PI * 2 - 2.7), x = Math.sin(a) * 0.68, z = Math.cos(a) * 0.62; for (let n = 0; n < 11; n++) { const b = A(new T.SphereGeometry(0.075 - n * 0.002, 12, 10), n > 9 ? this.m(this.tc) : hm, x * (1 + n * 0.008) + (n % 2 ? 0.012 : -0.012), 0.04 - n * 0.105, z * (1 + n * 0.006)); b.scale.y = 0.95; } } }
    if (hs === 'moicano') { casca(linha(0.33, 0.47, 0.68), 0.01, { risco: 0, mt: raspa(0.5) }); if (!chapeu) for (let k = 0; k < 15; k++) { const th = 0.8 - k * 0.17, y = Math.cos(th), z = Math.sin(th), L = 1 - abs(k - 6) * 0.03; [-0.05, 0.05].forEach((x) => mecha([[x, y * 0.6, z * 0.58], [x * 1.4, y * 0.85, z * 0.8 + 0.02], [x * 0.6, y * 1.12 * L, z * 1.0 * L + 0.12]], 0.13)); } }
    this.corte = this.corteL = null;
    if (chapeu) { const [y0, k] = st.acc.bone ? [0.165, 0.155] : [0.12, 0.2]; this.corteL = new T.Plane(new T.Vector3(0, -1, k).normalize(), y0 / Math.hypot(1, k)); this.corte = this.corteL.clone(); H.updateWorldMatrix(true, false); this.corte.applyMatrix4(H.matrixWorld); const cabe = (x, y, z, e = 0) => { const h = Math.hypot(x, z / 0.96), lim = 0.735 - e + 0.75 * Math.max(0, y0 + k * z - y); return h > lim ? lim / h : 1; };
      G.traverse((o) => { if (!o.geometry) return;
        if (o.isInstancedMesh) { const m = new T.Matrix4(); for (let n = 0; n < o.count; n++) { o.getMatrixAt(n, m); const q = m.elements, c = cabe(q[12], q[13], q[14], q[0] * 0.75); q[12] *= c; q[14] *= c; o.setMatrixAt(n, m); } }
        else if (!o.rotation.x) { const ps = o.geometry.attributes.position; for (let n = 0; n < ps.count; n++) { const x = ps.getX(n) * o.scale.x + o.position.x, y = ps.getY(n) * o.scale.y + o.position.y, z = ps.getZ(n) * o.scale.z + o.position.z, c = cabe(x, y, z); if (c < 1) ps.setXYZ(n, (x * c - o.position.x) / o.scale.x, ps.getY(n), (z * c - o.position.z) / o.scale.z); } o.geometry.computeVertexNormals(); } });
      G.traverse((o) => { if (o.material) { o.material.clippingPlanes = [this.corte]; o.material.clipShadows = true; } }); }
    const F = this.faceG = new T.Group(); H.add(F);
    const fa = (g, mt, x, y, z) => { const o = this.add(g, mt, x, y, z, F); o.castShadow = false; return o; };
    const lip = this.m(0x7a2e2e, { roughness: 0.4 }), tongue = this.m(0xe0607a, { roughness: 0.4 }), dark = this.m(0x3a1414, { roughness: 0.5 });
    if (st.mouth === 'sorriso') { const mo = fa(new T.TorusGeometry(0.07, 0.018, 8, 20, Math.PI), lip, 0, -0.24, 0.6); mo.rotation.z = Math.PI; mo.rotation.x = -0.2; }
    if (st.mouth === 'risada') { const mo = fa(new T.SphereGeometry(0.1, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), dark, 0, -0.22, 0.585); mo.scale.set(1.1, 1, 0.5); fa(new T.SphereGeometry(0.05, 12, 12), tongue, 0, -0.29, 0.6).scale.set(1.2, 0.6, 0.6); }
    if (st.mouth === 'neutro') { const mo = fa(new T.CapsuleGeometry(0.014, 0.09, 4, 8), lip, 0, -0.25, 0.6); mo.rotation.z = Math.PI / 2; }
    if (st.mouth === 'lingua') { const mo = fa(new T.TorusGeometry(0.07, 0.018, 8, 20, Math.PI), lip, 0, -0.24, 0.6); mo.rotation.z = Math.PI; fa(new T.SphereGeometry(0.045, 12, 12), tongue, 0.02, -0.31, 0.6).scale.set(1, 1.2, 0.5); }
    if (st.sardas) { const fm = this.m(0x8a4a2a, { roughness: 1 }); [[-0.3, -0.1], [-0.22, -0.14], [-0.36, -0.16], [0.3, -0.1], [0.22, -0.14], [0.36, -0.16], [-0.27, -0.2], [0.27, -0.2]].forEach(([x, y]) => fa(new T.SphereGeometry(0.012, 6, 6), fm, x, y, 0.6 - Math.abs(x) * 0.25)); }
    const bm = this.m(this.HC[st.hairColor], { roughness: 0.9 });
    // Desenho colado na pele: um pedaço da cabeça com um canvas por cima. X(ângulo) e Y(altura, 0.5 = meio da cabeça, 1 = queixo) viram pixels.
    const cola = (r0, w, h, desenha) => {
      const U = 80, V = 28, A0 = 1.56, t0 = 0.5, t1 = 0.9, ps = [], tx = [], ix = []; for (let u = 0; u <= U; u++) for (let v = 0; v <= V; v++) { const an = (u / U * 2 - 1) * A0, th = PI * mix(t0, t1, v / V); ps.push(Math.sin(an) * r0 * Math.sin(th), Math.cos(th) * r0 * 0.95, Math.cos(an) * r0 * Math.sin(th) * 0.95); tx.push(u / U, 1 - v / V); }
      for (let u = 0; u < U; u++) for (let v = 0; v < V; v++) { const p = u * (V + 1) + v, q = p + V + 1; ix.push(p, p + 1, q, q, p + 1, q + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(tx, 2)); g.setIndex(ix); g.computeVertexNormals();
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); desenha(c, (a) => (a / A0 + 1) / 2 * w, (y) => (y - t0) / (t1 - t0) * h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return fa(g, new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.75 }), 0, 0, 0);
    };
    if (st.barba === 'rala') {
      const cor = new T.Color(this.HC[st.hairColor]).lerp(new T.Color(this.SK[st.skin]), 0.12); const css = '#' + cor.getHexString();
      cola(0.6865, 1280, 512, (c, X, Y) => {
        const m = document.createElement('canvas'); m.width = 160; m.height = 64; const d = m.getContext('2d'); d.scale(0.125, 0.125); d.fillStyle = '#000';
        d.beginPath(); d.moveTo(X(-1.5), Y(0.47)); d.bezierCurveTo(X(-1.25), Y(0.6), X(-0.8), Y(0.655), X(-0.33), Y(0.63)); d.bezierCurveTo(X(-0.24), Y(0.585), X(-0.1), Y(0.578), X(0), Y(0.59)); d.bezierCurveTo(X(0.1), Y(0.578), X(0.24), Y(0.585), X(0.33), Y(0.63)); d.bezierCurveTo(X(0.8), Y(0.655), X(1.25), Y(0.6), X(1.5), Y(0.47)); d.lineTo(X(1.56), Y(0.6)); d.bezierCurveTo(X(1.2), Y(0.76), X(0.6), Y(0.8), X(0), Y(0.81)); d.bezierCurveTo(X(-0.6), Y(0.8), X(-1.2), Y(0.76), X(-1.56), Y(0.6)); d.closePath(); d.fill();
        d.globalCompositeOperation = 'destination-out'; d.beginPath(); d.ellipse(X(0), Y(0.64), X(0.245) - X(0), Y(0.671) - Y(0.64), 0, 0, PI * 2); d.fill(); d.globalAlpha = 0.4; [-1, 1].forEach((s2) => { d.beginPath(); d.ellipse(X(0.14 * s2), Y(0.683), X(0.1) - X(0), Y(0.66) - Y(0.645), 0, 0, PI * 2); d.fill(); });
        let q = 7; const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647); c.fillStyle = css; c.globalAlpha = 0.55; c.fillRect(0, 0, 1280, 512); c.globalAlpha = 0.6; c.strokeStyle = css; c.lineWidth = 2; for (let n = 0; n < 9000; n++) { const x = rnd() * 1280, y = rnd() * 512; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x - 640) * 0.004 + rnd() * 2 - 1, y + 5 + rnd() * 5); c.stroke(); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.imageSmoothingQuality = 'high'; c.drawImage(m, 0, 0, 1280, 512);
      });
    }
    if (st.mouth === 'sorrisao') cola(0.6885, 1280, 512, (c, X, Y) => {
      const boca = (g) => { c.beginPath(); c.moveTo(X(-0.205) - g, Y(0.612) - g * 0.6); c.quadraticCurveTo(X(0), Y(0.638) - g * 1.4, X(0.205) + g, Y(0.612) - g * 0.6); c.bezierCurveTo(X(0.15) + g, Y(0.672) + g, X(-0.15) - g, Y(0.672) + g, X(-0.205) - g, Y(0.612) - g * 0.6); c.closePath(); };
      c.lineJoin = 'round'; boca(7); c.fillStyle = '#A2574D'; c.fill(); boca(0); c.fillStyle = '#FFFDF8'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(120,100,110,.28)'; c.lineWidth = 2; [-0.12, -0.075, -0.03, 0.03, 0.075, 0.12].forEach((a) => { c.beginPath(); c.moveTo(X(a), Y(0.6)); c.lineTo(X(a), Y(0.68)); c.stroke(); }); c.restore();
    });
    if (st.barba === 'bigode') { [-1, 1].forEach((s) => { const b = fa(new T.CapsuleGeometry(0.03, 0.1, 4, 8), bm, 0.06 * s, -0.19, 0.615); b.rotation.z = Math.PI / 2 + 0.25 * s; }); }
    if (st.barba === 'cavanhaque') { fa(new T.SphereGeometry(0.07, 12, 12), bm, 0, -0.36, 0.56).scale.set(1, 1.2, 0.5); [-1, 1].forEach((s) => { const b = fa(new T.CapsuleGeometry(0.025, 0.08, 4, 8), bm, 0.06 * s, -0.19, 0.615); b.rotation.z = Math.PI / 2 + 0.25 * s; }); }
    if (st.barba === 'curta' || st.barba === 'cheia') {
      const cheia = st.barba === 'cheia', U = 96, V = 20, pos = [], ix = [];
      for (let u = 0; u <= U; u++) { const an = (u / U - 0.5) * 3.1, q = Math.abs(an); const top = PI * (q < 0.32 ? 0.655 : liso(0.655, 0.47, (q - 0.32) / 1.1)), fim = PI * (cheia ? 0.93 : 0.86);
        for (let v = 0; v <= V; v++) { const t = v / V, th = mix(top, fim, t), rr = 0.684 + (cheia ? 0.085 : 0.028) * Math.sqrt(Math.sin(PI * Math.min(0.97, t * 0.9 + 0.04))) * (1 - 0.6 * Math.pow(q / 1.55, 4)) + 0.006 * Math.sin(an * 46) * Math.min(1, t * 5); pos.push(Math.sin(an) * rr * Math.sin(th), Math.cos(th) * rr * 0.95 - (cheia ? 0.05 * t * Math.cos(an) : 0), Math.cos(an) * rr * Math.sin(th) * 0.95); } }
      for (let u = 0; u < U; u++) for (let v = 0; v < V; v++) { const p = u * (V + 1) + v, q = p + V + 1; ix.push(p, p + 1, q, q, p + 1, q + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const bm2 = bm.clone(); bm2.side = T.DoubleSide; fa(g, bm2, 0, 0, 0);
      [-1, 1].forEach((s) => { const b = fa(new T.CapsuleGeometry(cheia ? 0.036 : 0.026, 0.11, 6, 12), bm, 0.075 * s, -0.185, 0.632); b.rotation.z = PI / 2 + 0.28 * s; });
    }
    const E = this.eyeG = new T.Group(); E.position.set(0, 0, 0.575); E.scale.setScalar(1); H.add(E);
    const lash = this.m(0x1a1010, { roughness: 0.6 });
    [-1, 1].forEach((s) => {
      const x = 0.24 * s, ey = st.eyes;
      if (ey === 'feliz') { const f = this.add(new T.TorusGeometry(0.088, 0.024, 10, 28, Math.PI), lash, x, -0.03, 0.045, E); f.castShadow = false; }
      else {
        // Olho pintado no rosto, seguindo a curva da cabeça. Sem bola branca saltada.
        const g = new T.PlaneGeometry(0.36, 0.36, 18, 18), ps = g.attributes.position;
        for (let k = 0; k < ps.count; k++) { const X = ps.getX(k) + x, Y = ps.getY(k) - 0.02; ps.setXYZ(k, X, Y, 0.95 * Math.sqrt(Math.max(0, 0.4624 - X * X - (Y / 0.95) * (Y / 0.95))) + 0.008 - 0.575); }
        const o = new T.Mesh(g, new T.MeshBasicMaterial({ map: this.olho(ey, st.eyeColor, s), transparent: true, depthWrite: false })); o.renderOrder = 1; E.add(o);
      }
      const br = this.add(new T.CapsuleGeometry(0.02, 0.13, 6, 12), bm, x, ey === 'serio' ? 0.115 : 0.17, 0.05, E); br.castShadow = false;
      br.rotation.z = Math.PI / 2 + (ey === 'serio' ? 0.22 * s : -0.1 * s);
    });
    const C = this.accG = new T.Group(); H.add(C); const ac = st.acc;
    const B = (g, mt, x, y, z) => this.add(g, mt, x, y, z, C);
    const tm = this.fab(this.tc), dkm = this.m(0x1d1530, { roughness: 0.5 });
    if (ac.bone) {
      // Copa de seis gomos, faixa na borda e aba grossa e curva, saindo da própria borda.
      const borda = (a) => 0.15 + 0.112 * Math.cos(a), R0 = 0.765;
      const P = (a, t, f = 0) => { const tm = Math.acos(borda(a) / R0), th = t * tm, gomo = 0.012 * Math.sin(th) * abs(Math.cos((a * 6) / 2)), r = R0 + f + gomo + 0.035 * Math.sin(PI * Math.min(1, t * 1.02)) * (0.5 + 0.5 * Math.max(0, Math.cos(a))); return [Math.sin(a) * Math.sin(th) * r, Math.cos(th) * r * 1.03, Math.cos(a) * Math.sin(th) * r * 0.98 - 0.005]; };
      const malha = (U, V, fn, mt, uv) => { const ps = [], ix = [], tx = []; for (let u = 0; u <= U; u++) for (let v = 0; v <= V; v++) { ps.push(...fn(u / U, v / V)); tx.push(u / U, 1 - v / V); } for (let u = 0; u < U; u++) for (let v = 0; v < V; v++) { const p = u * (V + 1) + v, q = p + V + 1; ix.push(p, p + 1, q, q, p + 1, q + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(tx, 2)); g.setIndex(ix); g.computeVertexNormals(); return B(g, mt, 0, 0, 0); };
      const full = Boolean(ac.bonefull), roxo = !full && Boolean(ac.bonejump), jump = roxo || (!full && this.linha === 'JUMP HOUSE'), pastor = roxo || (jump && st.camisa === 'pastores'), corB = pastor ? new T.Color(CAMISAS.pastores.cor).getHex() : this.tc, pano = this.fab(full ? 0x050506 : corB), esc = this.fab(full ? 0x08080a : new T.Color(corB).multiplyScalar(0.62).getHex()); if (full) [pano, esc].forEach((m) => { m.sheen = 0; m.specularIntensity = 0.35; }); pano.side = esc.side = T.DoubleSide;
      malha(120, 32, (u, v) => P(u * PI * 2 - PI, v), pano);
      const linhaM = this.m(full ? 0xb07d1e : roxo ? 0xd9a21b : this.tcd, { roughness: full ? 0.5 : 0.9 }), tubo = (pts, r0, mt, fecha) => B(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q)), !!fecha), 64, r0, 8, !!fecha), mt, 0, 0, 0);
      for (let k = 0; k < 6; k++) { const a = (k + 0.5) * PI / 3, pts = []; for (let n = 0; n <= 12; n++) pts.push(P(a, 0.04 + n * 0.08, 0.001)); tubo(pts, 0.007, linhaM); }
      { const pts = []; for (let n = 0; n < 40; n++) pts.push(P(n / 40 * PI * 2, 1, 0)); tubo(pts, 0.016, linhaM, true); }
      const aba = (d) => (u, v) => { const w = u * 2 - 1, a = w * 1.0, b = P(a, 1, -0.004), f = Math.pow(Math.max(0, 1 - Math.pow(abs(w), 2.4)), 0.62), len = 0.45 * f * v; return [b[0] * (1 + 0.05 * v * (1 - w * w)), b[1] + 0.012 - (0.2 * w * w * v + 0.045 * v * v) * f - d * Math.min(1, 0.25 + f), b[2] + len]; };
      malha(48, 14, aba(0), esc); malha(48, 14, aba(0.034), esc); malha(48, 2, (u, v) => { const p = aba(0)(u, 1), q = aba(0.034)(u, 1); return p.map((c, i) => c + (q[i] - c) * v); }, esc);
      B(new T.SphereGeometry(0.045, 16, 12), linhaM, ...P(0, 0, 0.004)).scale.y = 0.55;
      const lg = malha(32, 16, (u, v) => (full ? P((u - 0.5) * 1.06, 0.47 + v * 0.45, 0.012) : jump ? P((u - 0.5) * 0.5, 0.47 + v * 0.45, 0.012) : P((u - 0.5) * 0.44, 0.5 + v * 0.36, 0.008)), new T.MeshStandardMaterial({ map: full ? this.logoFull() : jump ? this.logoJump(pastor ? null : MOLETOM_ADM.tinge) : this.badgeTex, transparent: true, roughness: 0.7 }), true); lg.castShadow = false;
    }
    if (ac.gorro) { const g = B(new T.SphereGeometry(0.77, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.48), tm, 0, 0.05, -0.04); g.rotation.x = -0.2; const fb = B(new T.TorusGeometry(0.72, 0.1, 12, 48), this.fab(this.tcd), 0, 0.1, 0.02); fb.rotation.x = Math.PI / 2 - 0.2; B(new T.SphereGeometry(0.16, 16, 16), this.fab(0xf4eedc), 0, 0.85, -0.18); }
    if (ac.faixa) { const f = B(new T.TorusGeometry(0.7, 0.07, 10, 48), tm, 0, 0.3, -0.02); f.rotation.x = Math.PI / 2 - 0.35; f.scale.set(1, 1, 0.6); }
    if (ac.fone) { const hb = B(new T.TorusGeometry(0.74, 0.05, 10, 40, Math.PI), dkm, 0, 0.02, -0.02); [-1, 1].forEach((s) => { const cup = B(new T.CylinderGeometry(0.18, 0.18, 0.12, 24), this.m(0xf5f04e, { roughness: 0.3 }), 0.72 * s, -0.04, -0.02); cup.rotation.z = Math.PI / 2; }); }
    if (ac.oculos || ac.escuro) { const fr = ac.escuro ? dkm : this.m(0x8a5a2b, { roughness: 0.3 }); const lens = ac.escuro ? new T.MeshPhysicalMaterial({ color: 0x140a20, roughness: 0.05, metalness: 0.4, clearcoat: 1 }) : new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0, depthWrite: false }); [-1, 1].forEach((s) => { B(new T.TorusGeometry(0.19, 0.025, 8, 28), fr, 0.25 * s, 0, 0.68); B(new T.CircleGeometry(0.18, 28), lens, 0.25 * s, 0, 0.685).renderOrder = 3; const arm = B(new T.CylinderGeometry(0.015, 0.015, 0.5, 6), fr, 0.44 * s, 0, 0.4); arm.rotation.x = Math.PI / 2; }); B(new T.BoxGeometry(0.1, 0.025, 0.025), fr, 0, 0.03, 0.69); }
    if (ac.quadrado) {
      const fr = this.m(0x17131c, { roughness: 0.25, clearcoat: 0.8 }), lens = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0, depthWrite: false });
      const q = (F, l, h, r) => { F.moveTo(-l + r, -h); F.lineTo(l - r, -h); F.quadraticCurveTo(l, -h, l, -h + r); F.lineTo(l, h - r); F.quadraticCurveTo(l, h, l - r, h); F.lineTo(-l + r, h); F.quadraticCurveTo(-l, h, -l, h - r); F.lineTo(-l, -h + r); F.quadraticCurveTo(-l, -h, -l + r, -h); return F; };
      const ar = q(new T.Shape(), 0.215, 0.185, 0.06); ar.holes.push(q(new T.Path(), 0.178, 0.148, 0.04)); const ga = new T.ExtrudeGeometry(ar, { depth: 0.03, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.007, bevelSegments: 2, curveSegments: 8 }), gl = new T.ShapeGeometry(q(new T.Shape(), 0.18, 0.15, 0.04));
      [-1, 1].forEach((s) => { B(ga, fr, 0.25 * s, 0, 0.665).rotation.y = 0.1 * s; const l = B(gl, lens, 0.25 * s, 0, 0.685); l.rotation.y = 0.1 * s; l.renderOrder = 3; const arm = B(new T.BoxGeometry(0.028, 0.045, 0.62), fr, 0.592 * s, 0.08, 0.36); arm.rotation.y = -0.36 * s; });
      B(new T.BoxGeometry(0.09, 0.035, 0.035), fr, 0, 0.04, 0.69);
    }
    const gold = this.m(0xffc832, { roughness: 0.25, metalness: 0.25, clearcoat: 1, emissive: 0x8a5200, emissiveIntensity: 0.55 }), gem = this.m(0xe0402f, { roughness: 0.05, clearcoat: 1 });
    if (ac.coroa) { const cr = new T.Group(); cr.position.set(0, 0.79, -0.02); cr.rotation.x = -0.1; cr.scale.setScalar(1.18); C.add(cr); this.add(new T.CylinderGeometry(0.36, 0.33, 0.16, 32, 1, true), gold, 0, 0, 0, cr).material.side = T.DoubleSide; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; this.add(new T.ConeGeometry(0.07, 0.2, 12), gold, Math.cos(a) * 0.34, 0.17, Math.sin(a) * 0.32, cr); this.add(new T.SphereGeometry(0.035, 10, 10), gold, Math.cos(a) * 0.34, 0.28, Math.sin(a) * 0.32, cr); this.add(new T.SphereGeometry(0.035, 10, 10), gem, Math.cos(a + 0.5) * 0.36, 0, Math.sin(a + 0.5) * 0.34, cr); } }
    const X = this.extraG = new T.Group(); this.root.add(X);
    if (ac.aura) { const am = new T.MeshBasicMaterial({ color: 0xf5f04e, transparent: true, opacity: 0.85 }); const r1 = this.add(new T.TorusGeometry(1.0, 0.025, 8, 80), am, 0, 0.25, 0, X); r1.rotation.x = Math.PI / 2; const r2 = this.add(new T.TorusGeometry(0.75, 0.02, 8, 80), am, 0, 2.95, 0, X); r2.rotation.x = Math.PI / 2; const glow = this.add(new T.SphereGeometry(1.25, 32, 32), new T.MeshBasicMaterial({ color: 0xf5f04e, transparent: true, opacity: 0.09, depthWrite: false }), 0, 1.5, 0, X); glow.scale.set(0.95, 1.35, 0.95); glow.castShadow = false; for (let i = 0; i < 14; i++) { const a = i * 2.4; this.add(new T.SphereGeometry(0.03, 8, 8), am, Math.cos(a) * 0.95, 0.4 + (i / 14) * 2.4, Math.sin(a) * 0.95, X).castShadow = false; } }
    if (ac.trofeu) { const tg = new T.Group(); tg.position.set(0.78, 0.95, 0.12); X.add(tg); const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(0.06 + Math.sin(t * Math.PI * 0.5) * 0.16, t * 0.3)); } this.add(new T.LatheGeometry(pts, 32), gold, 0, 0.18, 0, tg).material.side = T.DoubleSide; this.add(new T.CylinderGeometry(0.03, 0.03, 0.14, 12), gold, 0, 0.11, 0, tg); this.add(new T.CylinderGeometry(0.1, 0.12, 0.06, 24), gold, 0, 0.02, 0, tg); [-1, 1].forEach((s2) => { const h = this.add(new T.TorusGeometry(0.07, 0.018, 8, 16, Math.PI), gold, 0.2 * s2, 0.36, 0, tg); h.rotation.z = -Math.PI / 2 * s2; }); }
  }
  // Estampa do peito de cada camisa
  estampa(C) {
    const k = C || null; if (this.estK === k) return; this.estK = k; const c = this.estCv.getContext('2d'); c.clearRect(0, 0, 810, 600); if (!C) { this.estTex.needsUpdate = true; return; }
    const F = 'Unbounded, Arial Black, sans-serif', T2 = (t, y, px, cor) => { let f = px; c.font = `900 ${f}px ${F}`; while (c.measureText(t).width > 740 && f > 30) { f -= 4; c.font = `900 ${f}px ${F}`; } c.fillStyle = cor; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 405, y); };
    const pinta = (img) => { if (this.estK !== k) return; c.clearRect(0, 0, 810, 600); if (C.jaqueta) { this.frenteJaqueta(c, img); this.estTex.needsUpdate = true; return; } if (img) { const w = C.lw, h = w * img.height / img.width; c.drawImage(img, 405 - w / 2, C.ly, w, h); if (C.tinge) { c.globalCompositeOperation = 'source-in'; c.fillStyle = C.tinge; c.fillRect(0, 0, 810, 600); c.globalCompositeOperation = 'source-over'; } } (C.textos || []).forEach((t) => T2(...t)); this.estTex.needsUpdate = true; };
    const vai = () => { if (!C.logo) return pinta(null); const i = new Image(); i.onload = () => pinta(i); i.onerror = () => pinta(null); i.src = C.logo; }; vai(); document.fonts?.load?.(`900 60px Unbounded`).then(() => vai()).catch(() => {});
  }
  // Jaqueta aberta em cima, com zíper, a camiseta do A por baixo e o emblema dourado no peito.
  frenteJaqueta(c, a) {
    c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.moveTo(150, -10); c.quadraticCurveTo(270, 220, 405, 470); c.quadraticCurveTo(540, 220, 660, -10); c.closePath(); c.save(); c.fillStyle = '#030304'; c.fill(); c.clip();
    if (a) c.drawImage(a, 405 - 165, 40, 330, 330 * a.height / a.width); c.restore();
    c.strokeStyle = '#2B2A30'; c.lineWidth = 26; c.beginPath(); c.moveTo(150, -10); c.quadraticCurveTo(270, 220, 405, 470); c.quadraticCurveTo(540, 220, 660, -10); c.stroke();
    c.strokeStyle = '#A9A6AE'; c.lineWidth = 6; c.setLineDash([5, 9]); c.beginPath(); c.moveTo(150, -10); c.quadraticCurveTo(270, 220, 405, 470); c.quadraticCurveTo(540, 220, 660, -10); c.stroke();
    c.setLineDash([]); c.strokeStyle = '#2B2A30'; c.lineWidth = 22; c.beginPath(); c.moveTo(405, 470); c.lineTo(405, 600); c.stroke(); c.setLineDash([5, 9]); c.strokeStyle = '#A9A6AE'; c.lineWidth = 6; c.stroke(); c.setLineDash([]);
    c.fillStyle = '#C9C6CE'; c.fillRect(395, 462, 20, 46);
    c.strokeStyle = '#E3AE3C'; c.fillStyle = '#0A090B'; c.lineWidth = 9; c.beginPath(); c.arc(715, 200, 62, 0, Math.PI * 2); c.fill(); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(715, 200, 49, 0, Math.PI * 2); c.stroke(); if (a) c.drawImage(a, 715 - 37, 200 - 36, 74, 74 * a.height / a.width);
  }
  // Desenha o olho num quadrado de 256 px. s = -1 ou 1 diz o lado, pra espelhar.
  olho(tipo, cor, s) {
    const escuro = this.state.skin >= 6 && this.state.skin <= 10, K = `${tipo}-${cor}-${s}-${escuro}`; this.olhos = this.olhos || {}; if (this.olhos[K]) return this.olhos[K];
    const T = this.T, cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), iris = this.EC[cor] || this.EC[0], preto = '#1A1012';
    const oval = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); c.fill(); };
    c.translate(128, 128); c.scale(s * 1.14, 1.14); c.lineCap = 'round'; c.lineJoin = 'round';
    if (tipo === 'normal' || tipo === 'serio') {
      const h = tipo === 'serio' ? 27 : 40; const forma = () => { c.beginPath(); c.moveTo(-62, 8); c.quadraticCurveTo(-30, -h - 14, 14, -h - 8); c.quadraticCurveTo(54, -h, 64, -4); c.quadraticCurveTo(46, 40, 2, 42); c.quadraticCurveTo(-42, 40, -62, 8); c.closePath(); };
      forma(); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(60,40,90,.16)'; c.fillRect(-80, -70, 160, 36 + (40 - h)); oval(0, 0, 36, 40, iris); oval(0, 2, 20, 23, preto); oval(13 * s, -14, 10, 10, '#fff'); c.restore();
      c.strokeStyle = preto; c.lineWidth = 13; c.beginPath(); c.moveTo(-63, 9); c.quadraticCurveTo(-30, -h - 14, 14, -h - 8); c.quadraticCurveTo(54, -h, 68, -8); c.stroke();
    } else {
      if (escuro) oval(0, 6, 52, 70, 'rgba(255,240,225,.42)');
      oval(0, 6, 46, 64, preto); c.save(); c.beginPath(); c.ellipse(0, 6, 40, 58, 0, 0, Math.PI * 2); c.clip(); const g = c.createLinearGradient(0, -10, 0, 66); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, iris); c.fillStyle = g; c.fillRect(-50, -60, 100, 130); c.restore();
      oval(14 * s, -20, 15, 18, '#fff'); oval(-13 * s, 32, 7, 8, 'rgba(255,255,255,.8)');
      if (tipo === 'cilios') { c.strokeStyle = preto; c.lineWidth = 10; [[30, -40, 58, -62], [41, -20, 74, -34], [45, 0, 78, -6]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 2, (b + e) / 2 + 4, d, e); c.stroke(); }); }
    }
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return (this.olhos[K] = t);
  }
  // Frente do boné de quem fez o Atualizei Full: só a logo do Atualizei
  logoFull() {
    if (this.fullTex) return this.fullTex; const T = this.T, cv = document.createElement('canvas'); cv.width = 800; cv.height = 440; const c = cv.getContext('2d'), t = this.fullTex = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const i = new Image(); i.onload = () => { const h = 780 * i.height / i.width; c.drawImage(i, 10, 235 - h / 2, 780, h); t.needsUpdate = true; }; i.src = 'img/camisa_atualizei.webp'; return t;
  }
  // Frente do boné da administração: a casa da Jump solta, igual à do moletom
  logoJump(cor) {
    const K = 'jump' + cor; this.jt = this.jt || {}; if (this.jt[K]) return this.jt[K]; const T = this.T, cv = document.createElement('canvas'); cv.width = 420; cv.height = 440; const c = cv.getContext('2d'), t = this.jt[K] = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const i = new Image(); i.onload = () => { const h = 400, w = h * i.width / i.height; c.drawImage(i, 210 - w / 2, 20, w, h); if (cor) { c.globalCompositeOperation = 'source-in'; c.fillStyle = cor; c.fillRect(0, 0, 420, 440); } t.needsUpdate = true; }; i.src = 'img/logo.png'; return t;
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
    if (this.CM?.costas) { this.CM.costas.forEach((t, k) => { let f = this.CM.grande || t.length < 5 ? 100 : 84; ctx.font = `900 ${f}px Unbounded, Arial Black, sans-serif`; while (ctx.measureText(t).width > 480 && f > 40) { f -= 4; ctx.font = `900 ${f}px Unbounded, Arial Black, sans-serif`; } ctx.fillStyle = this.CM.tintaCostas?.[k] || (k ? '#FFFFFF' : '#F5F04E'); ctx.fillText(t, 256, 54 + k * 88); }); this.nameTex.needsUpdate = true; return; }
    let fs = 96; ctx.font = '900 ' + fs + 'px Unbounded, Arial Black, sans-serif'; while (ctx.measureText(nome).width > 470 && fs > 40) { fs -= 4; ctx.font = '900 ' + fs + 'px Unbounded, Arial Black, sans-serif'; }
    ctx.lineWidth = 14; ctx.strokeStyle = '#2A0B52'; ctx.strokeText(nome, 256, 82); ctx.fillStyle = '#F5F04E'; ctx.fillText(nome, 256, 82);
    ctx.font = '800 40px Arial, sans-serif'; ctx.fillStyle = '#2A0B52'; ctx.fillStyle = this.linhaCam ? (this.CM.tinta || '#F5F04E') : '#2A0B52'; ctx.fillText(this.linhaCam || this.linha || 'EQUIPE ' + this.teamName.toUpperCase(), 256, 166);
    this.nameTex.needsUpdate = true;
  }
  get SK() { return ['#FBE2CF', '#F3D2B8', '#EBC09D', '#DDA77E', '#C98B5E', '#B47548', '#9A5F38', '#7E4A2A', '#653920', '#4D2A17', '#3B1F11', '#F0C9A8']; }
  get HC() { return ['#14100E', '#3A2418', '#5C3A22', '#8A5A2B', '#B98547', '#E2C27A', '#C4472B', '#E7E3DC', '#6B3FD0', '#2E6BE0']; }
  get PC() { return ['#231A3A', '#141414', '#3B4A6B', '#6B7A8F', '#D9CBB0', '#4E5B31', '#5A3A22', '#F4EEDC']; }
  get SC() { return ['#F7F3EA', '#141414', '#F5F04E', '#5B16A0', '#E0402F', '#2E6BE0', '#7DB043', this.tcs]; }
  get SO() { return ['#2A0B52', '#F7F3EA', '#141414', '#F5F04E', '#E0402F', this.tcs]; }
  get EC() { return ['#4A2C1A', '#6E4421', '#2F6FD6', '#3C8F4A', '#7A4FD0', '#7D8A99', '#C9952E']; }
}
