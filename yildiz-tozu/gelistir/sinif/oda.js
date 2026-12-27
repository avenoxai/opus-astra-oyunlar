// Sınıf: filmin evi. Geometri ve dolaylı ışık bake/ betiklerinden (numpy + Cycles), dokular yüklemede GPU'da, güneş ve yansıma çalışma anında.
import * as THREE from 'three';
import { TAHTA, OLUK } from './olcu.js';
import geometri from '../../referans/tebesir/varlik/sinif.bin';
import isikVeri from './sinif_isik.bin';
import { ac, geo, isikCoz, isikDoku } from '../../referans/tebesir/src/sahne/sinif/yukle.js';
import { dokular } from './doku.js';
import { malzemeler } from '../../referans/tebesir/src/sahne/sinif/malzeme.js';
import { kureDoku } from './kure.js';
export async function kur(b) {
  const r = b.r, kok = new THREE.Group(); b.sahne.add(kok); kok.name = 'sinif'; const [V, L] = await Promise.all([ac(geometri), ac(isikVeri)]), D = dokular(r), yari = (n = 1) => new THREE.WebGLRenderTarget(Math.max(2, b.motor.w >> 2), Math.max(2, b.motor.h >> 2), { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: true });
  const [AW, AH] = L.atlas, yz = yari(), ys = yari(), U = { ...b.isik.U, uKam: b.U.uKam, uTa: b.U.uTa, uEkran: b.U.uEkran, uToh: { value: 0 }, uKes: { value: -9 }, uSaat: { value: 0 }, uCan: { value: new THREE.Vector4() }, uYan: { value: new THREE.Vector4(1, b.motor.h / 4, 0, 0) }, yanZ: { value: yz.texture }, yanS: { value: ys.texture }, hrA: { value: isikDoku(L, 'kabukA', AW, AH) }, hrB: { value: isikDoku(L, 'kabukB', AW, AH) }, kure: { value: kureDoku(b.yazi.rastgele) } };
  for (const k of ['onR', 'onE', 'penR', 'penE', 'mozR', 'mozE', 'tabR', 'tabE', 'leke', 'ahsap', 'ahsapE', 'ince']) U[k] = { value: D[k] };
  const M = malzemeler(b.isikGLSL, U), ayna = new THREE.Scene();
  ayna.matrixWorldAutoUpdate = false;
  const ag = (g, m, kap = kok, golge = false) => {
    const o = new THREE.Mesh(g, m); o.frustumCulled = false;
    o.matrixAutoUpdate = false; kap.add(o);
    if (golge) b.isik.golgeVer(o);
    return o;
  };
  // kabuk: zemin ayrı, kalanı tek
  const gk = geo(V, 'kabuk'), mk = V.d.kabukK, ix = gk.index.array, zi = [], di = []; for (let i = 0; i < ix.length; i += 3) (mk[ix[i] * 4] === 5 ? zi : di).push(ix[i], ix[i + 1], ix[i + 2]); const alt = i => { const g = gk.clone(); g.setIndex(i); return g; }, gz = alt(zi), gd = alt(di);
  ag(gz, M.ana.zemin); ag(gd, M.ana.duvar); ag(gz, M.ayna.zemin, ayna).userData.zemin = true; ag(gd, M.ayna.duvar, ayna);
  const ge = geo(V,'esya');
  function koseIsigi(ad) {
    const veri = isikCoz(L,ad);
    // Eski aygıtlarda yarı hassas sayıları GL'ye göndermeden aç.
    const renk = typeof Float16Array === 'undefined'
      ? Float32Array.from(veri, THREE.DataUtils.fromHalfFloat)
      : new Float16Array(veri.buffer);
    return new THREE.BufferAttribute(renk,4);
  }
  ge.setAttribute('iA', koseIsigi('esyaA'));
  ge.setAttribute('iB', koseIsigi('esyaB'));
  ag(ge, M.ana.esya, kok, true);
  ag(ge, M.ayna.esya, ayna);
  const ornek = (ad, mats, golge) => { const g = geo(V, ad), nv = g.attributes.position.count, n = mats.length, h = Math.ceil(nv * n / 2048), u = { isA: { value: isikDoku(L, ad + 'A', 2048, h, THREE.NearestFilter) }, isB: { value: isikDoku(L, ad + 'B', 2048, h, THREE.NearestFilter) }, nv: { value: nv } }, yap = (kume, kap) => { const o = new THREE.InstancedMesh(g, kume.ornekli(u), n); mats.forEach((m, i) => o.setMatrixAt(i, m)); o.frustumCulled = false; o.matrixAutoUpdate = false; kap.add(o); return o; }, a = yap(M.ana, kok); if (golge) b.isik.golgeVer(a); return [a, yap(M.ayna, ayna)]; };
  const mat = ([x, y, z, a]) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z); ornek('sira', V.sira.map(mat), true); const [, pa] = ornek('petek', V.petek.map(mat), true); pa.visible = false;
  // tahta vekili: yalnız aynalarda (tahtanın kendisi başka modülün)
  { const g = new THREE.PlaneGeometry(TAHTA.x1 - TAHTA.x0, TAHTA.y1 - TAHTA.y0); g.translate(0, (TAHTA.y0 + TAHTA.y1) / 2, TAHTA.z); const m = (c) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: 'out vec3 wp; void main(){ wp = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.0); }', fragmentShader: `precision highp float; precision highp int; in vec3 wp; out vec4 o; uniform float uKes; ${b.isikGLSL} void main(){ if(wp.y < uKes) discard; vec3 n = vec3(0,0,1); o = vec4(${c}*(ortam(wp,n) + gRenk*gGun*gunesGorur(wp)*max(dot(n,gYon),0.0)*0.318), 1.0); }` }); ag(g, m('vec3(0.034,0.046,0.040)'), ayna);
    const c = TAHTA.cerceve, q = new THREE.PlaneGeometry(TAHTA.x1 - TAHTA.x0 + 2 * c, TAHTA.y1 - TAHTA.y0 + 2 * c); q.translate(0, (TAHTA.y0 + TAHTA.y1) / 2, 0.03); ag(q, m('vec3(0.26,0.145,0.065)'), ayna); const t = new THREE.BoxGeometry(TAHTA.x1 - TAHTA.x0, 0.014, 0.10); t.translate(0, OLUK.y - 0.006, 0.09); ag(t, m('vec3(0.26,0.145,0.065)'), ayna); }
  // camlar
  { const P = [], N = [], T = [], I = []; for (const c of V.camlar) { const k = P.length / 3, ac_ = c.tur === 'acik' ? 1 : 0, o = c.q[0]; c.q.forEach(p => { P.push(...p); N.push(...c.n, ac_); T.push(Math.hypot(p[0] - o[0], p[2] - o[2]), p[1] - o[1]); }); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } if (V.d.bardakP) { const q = geo(V, 'bardak'), a = q.attributes.position, k = P.length / 3, nn = q.attributes.nor, e = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); const x = nn.getX(i) * 2 - 1, y = nn.getY(i) * 2 - 1, z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); e.set(x + (x >= 0 ? -t : t), y + (y >= 0 ? -t : t), z).normalize(); N.push(e.x, e.y, e.z, 2); T.push(0, 0); } for (const i of q.index.array) I.push(k + i); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('cn', new THREE.Float32BufferAttribute(N, 4)); g.setAttribute('uvc', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); const o = ag(g, M.cam); o.renderOrder = 2; }
  // düzlemsel yansıma: kamerayı y=h düzleminde aynala
  const ak = new THREE.PerspectiveCamera(); ak.matrixAutoUpdate = false; ak.matrixWorldAutoUpdate = false; const S = new THREE.Matrix4(), eski = new THREE.Vector3(), en = new THREE.Vector2(), aynala = (kam, h, rt, zemin) => {
    S.set(1, 0, 0, 0, 0, -1, 0, 2 * h, 0, 0, 1, 0, 0, 0, 0, 1); ak.matrixWorld.multiplyMatrices(S, kam.matrixWorld); ak.matrixWorldInverse.copy(ak.matrixWorld).invert(); ak.projectionMatrix.copy(kam.projectionMatrix); ak.projectionMatrixInverse.copy(kam.projectionMatrixInverse); eski.copy(b.U.uKam.value); b.U.uKam.value.y = 2 * h - eski.y; U.uKes.value = h > 0 ? h + 0.006 : -9; for (const o of ayna.children) if (o.userData.zemin) o.visible = !zemin && false; r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(true, true, false); r.render(ayna, ak); b.U.uKam.value.copy(eski); U.uKes.value = -9; r.setRenderTarget(null); };
  return {
    kok,
    hazirla(kam, t, uzak) {
      U.uSaat.value = 55080 + 23400*b.isik.U.gAy.value + t;
      U.uCan.value.x = 0.002 * Math.max(0.0, Math.sin(0.56 * t + 0.4));
      if (uzak <= 0.08) { U.uYan.value.x = 0; return; }
      U.uYan.value.x = Math.min(1, (uzak - 0.08) * 8);
      const w = Math.max(2, b.motor.w >> 2), h = Math.max(2, b.motor.h >> 2);
      if (yz.width !== w || yz.height !== h) {
        yz.setSize(w,h); ys.setSize(w,h);
        U.uYan.value.y = h;
      }
      aynala(kam, 0, yz, true); aynala(kam, 0.75, ys, false);
    },
    kapat() { D.kapat(); yz.dispose(); ys.dispose(); U.kure.value.dispose(); U.hrA.value.dispose(); U.hrB.value.dispose(); }
  };
}
