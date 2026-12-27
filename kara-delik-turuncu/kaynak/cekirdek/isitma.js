// Boru hattı ısıtma. Ekran kartı bir gölgelendiriciyi yeni bir hedef biçimi, karışım ya da köşe düzeniyle ilk kez çizerken 50-200 ms durabilir.
// Yapımda (kaynak/arac/isit.mjs) oyun baştan sona kuru oynatılır, kullanılan her bileşim bir kez kaydedilir -> veri/isitma.json.
// Açılışta hepsi 4x4'lük boş bir hedefe birer üçgenle çizilir; oyun sırasında ilk kullanım kalmaz. Görüntüye etkisi yoktur.
const BICIM = ['R8', 'RG8', 'RGBA8', 'SRGB8_ALPHA8', 'RGB10_A2', 'R11F_G11F_B10F', 'R16F', 'RG16F', 'RGBA16F', 'R32F', 'RG32F', 'RGBA32F', 'R32UI', 'DEPTH_COMPONENT32F', 'DEPTH_COMPONENT24', 'DEPTH_COMPONENT16'];
const TIP = { BYTE: 1, UNSIGNED_BYTE: 1, SHORT: 2, UNSIGNED_SHORT: 2, HALF_FLOAT: 2, INT: 4, UNSIGNED_INT: 4, FLOAT: 4, INT_2_10_10_10_REV: 0, UNSIGNED_INT_2_10_10_10_REV: 0 };
const CARPAN = ['ZERO', 'ONE', 'SRC_COLOR', 'ONE_MINUS_SRC_COLOR', 'DST_COLOR', 'ONE_MINUS_DST_COLOR', 'SRC_ALPHA', 'ONE_MINUS_SRC_ALPHA', 'DST_ALPHA', 'ONE_MINUS_DST_ALPHA', 'CONSTANT_COLOR', 'ONE_MINUS_CONSTANT_COLOR', 'CONSTANT_ALPHA', 'ONE_MINUS_CONSTANT_ALPHA', 'SRC_ALPHA_SATURATE'];
const ISLEM = ['FUNC_ADD', 'FUNC_SUBTRACT', 'FUNC_REVERSE_SUBTRACT', 'MIN', 'MAX'];

// yapım aracı: bağlamı sarar, her çizimde bileşimi yazar
export function kayitSar(g) {
  const ad = (L) => new Map(L.map(x => [g[x], x])), B = ad(BICIM), T = ad(Object.keys(TIP)), C = ad(CARPAN), I = ad(ISLEM), liste = new Map(), progAd = new Map();
  const S = { p: null, v: null, f: null, bl: false, bf: ['ONE', 'ZERO', 'ONE', 'ZERO'], be: ['FUNC_ADD', 'FUNC_ADD'], cm: 15, b: g.TEXTURE0 }, bag = {}, db = new Map(), rb = new Map(), fb = new Map(), va = new Map(); let sonRb = null;
  const V = () => { let x = va.get(S.v); if (!x) va.set(S.v, x = { a: {}, e: {}, d: {} }); return x; }, FF = () => { let x = fb.get(S.f); if (!x) fb.set(S.f, x = { a: {}, d: null, db: null }); return x; };
  const cizildi = (m) => {
    const f = FF(), v = V(), t = m === g.POINTS ? 0 : m === g.LINES || m === g.LINE_STRIP || m === g.LINE_LOOP ? 1 : 2, renk = Object.keys(f.a).map(Number).sort((a, b) => a - b).map(i => f.a[i]);
    const o = { p: progAd.get(S.p) || '?', f: S.f ? renk : 0, d: S.f ? f.d || 0 : 0, k: S.f && f.db ? f.db : 0, b: S.bl ? [...S.bf, ...S.be] : 0, m: S.cm, t, v: Object.keys(v.e).filter(i => v.e[i] && v.a[i]).map(i => [+i, ...v.a[i], v.d[i] || 0]) }, y = JSON.stringify(o);
    if (!liste.has(y)) { liste.set(y, o); K.yeni.push(o.p); }
  };
  const ekle = (nokta, x) => { const f = FF(), D = g.DEPTH_ATTACHMENT; if (nokta === D) f.d = x; else for (let i = 0; i < 8; i++) if (nokta === g.COLOR_ATTACHMENT0 + i) f.a[i] = x; };
  const W = {
    useProgram(p) { S.p = p; }, bindVertexArray(v) { S.v = v; }, enableVertexAttribArray(i) { V().e[i] = 1; }, disableVertexAttribArray(i) { V().e[i] = 0; },
    vertexAttribPointer(i, n, t, nr, st, o) { const x = T.get(t); V().a[i] = [n, x, nr ? 1 : 0, 0, st || (TIP[x] ? n * TIP[x] : 4), (o || 0) % 4]; }, vertexAttribIPointer(i, n, t, st, o) { const x = T.get(t); V().a[i] = [n, x, 0, 1, st || n * TIP[x], (o || 0) % 4]; }, vertexAttribDivisor(i, d) { V().d[i] = d; },
    bindFramebuffer(t, f) { if (t !== g.READ_FRAMEBUFFER) S.f = f; }, framebufferTexture2D(t, n, tt, x) { if (t !== g.READ_FRAMEBUFFER) ekle(n, db.get(x)); }, framebufferTextureLayer(t, n, x) { if (t !== g.READ_FRAMEBUFFER) ekle(n, db.get(x)); }, framebufferRenderbuffer(t, n, _, x) { if (t !== g.READ_FRAMEBUFFER) ekle(n, rb.get(x)); }, bindRenderbuffer(_, x) { sonRb = x; }, renderbufferStorage(_, i) { rb.set(sonRb, B.get(i)); },
    drawBuffers(L) { const y = L.map(x => x === g.NONE ? 0 : 1); FF().db = y; }, activeTexture(u) { S.b = u; }, bindTexture(t, x) { bag[S.b + '|' + t] = x; }, texStorage2D(t, n, i) { db.set(bag[S.b + '|' + t], B.get(i)); }, texStorage3D(t, n, i) { db.set(bag[S.b + '|' + t], B.get(i)); }, texImage2D(t, l, i) { db.set(bag[S.b + '|' + t], B.get(i)); },
    enable(c) { if (c === g.BLEND) S.bl = true; }, disable(c) { if (c === g.BLEND) S.bl = false; }, blendFunc(a, b) { S.bf = [C.get(a), C.get(b), C.get(a), C.get(b)]; }, blendFuncSeparate(a, b, c, d) { S.bf = [C.get(a), C.get(b), C.get(c), C.get(d)]; }, blendEquation(a) { S.be = [I.get(a), I.get(a)]; }, blendEquationSeparate(a, b) { S.be = [I.get(a), I.get(b)]; }, colorMask(r, y, b, a) { S.cm = (r ? 1 : 0) | (y ? 2 : 0) | (b ? 4 : 0) | (a ? 8 : 0); },
    drawArrays: cizildi, drawElements: cizildi, drawArraysInstanced: cizildi, drawElementsInstanced: cizildi, drawRangeElements: cizildi,
  };
  const K = globalThis.ISIT = { yeni: [], liste: () => [...liste.values()].filter(o => !/^(doku-|su-doku|delik-gurultu)/.test(o.p)), /* yükleme sırasında zaten çizilenler dışarıda */ program: (p, a) => progAd.set(p, a) }, sarili = new Map();
  return new Proxy(g, { get(h, k) { const x = h[k]; if (typeof x !== 'function') return x; let y = sarili.get(k); if (y) return y; if (k === 'getExtension') y = (e) => { const u = h.getExtension(e); return u && e === 'WEBGL_multi_draw' ? new Proxy(u, { get: (z, q) => typeof z[q] === 'function' ? (m, ...r) => { cizildi(m); return z[q](m, ...r); } : z[q] }) : u; }; else { const w = W[k]; y = w ? (...a) => { w(...a); return h[k](...a); } : (...a) => h[k](...a); } sarili.set(k, y); return y; } });
}

// açılışta: kayıttaki bileşimleri çizer. ilerle(n): n bileşim daha; bitti(): ekran kartı hepsini bitirdi mi
export function isitKur(G, KAYIT) {
  const { gl } = G, tampon = gl.createBuffer(), F = new Map(), V = new Map(), dokular = [], bos = {}; let i = 0, cit = null, cizilen = 0;
  gl.bindBuffer(gl.ARRAY_BUFFER, tampon); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(8192), gl.STATIC_DRAW);
  const fb = (o) => { if (!o.f) return null; const y = JSON.stringify([o.f, o.d, o.k]); let f = F.get(y); if (f) return f; f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); const yap = (b, n) => { const t = gl.createTexture(); dokular.push(t); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl[b], 4, 4); gl.framebufferTexture2D(gl.FRAMEBUFFER, n, gl.TEXTURE_2D, t, 0); }; o.f.forEach((b, j) => b && yap(b, gl.COLOR_ATTACHMENT0 + j)); if (o.d) yap(o.d, gl.DEPTH_ATTACHMENT); const k = o.k || (o.f.length ? o.f.map(() => 1) : [0]); gl.drawBuffers(k.map((x, j) => x ? gl.COLOR_ATTACHMENT0 + j : gl.NONE)); f.tam = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; F.set(y, f); return f; };
  const vao = (L) => { if (!L.length) return G.bosVao; const y = JSON.stringify(L); let v = V.get(y); if (v) return v; v = gl.createVertexArray(); G.vao(v); gl.bindBuffer(gl.ARRAY_BUFFER, tampon); for (const [n, s, t, nr, tam, st, o, d] of L) { gl.enableVertexAttribArray(n); if (tam) gl.vertexAttribIPointer(n, s, gl[t], st, o); else gl.vertexAttribPointer(n, s, gl[t], !!nr, st, o); if (d) gl.vertexAttribDivisor(n, d); } V.set(y, v); return v; };
  const TUR = [['SAMPLER_2D', '2d', 'rgba8'], ['SAMPLER_3D', '3d', 'rgba8'], ['SAMPLER_CUBE', 'kup', 'rgba8'], ['SAMPLER_2D_ARRAY', 'dizi', 'rgba8'], ['SAMPLER_2D_SHADOW', '2d', 'd16', 1], ['SAMPLER_2D_ARRAY_SHADOW', 'dizi', 'd16', 1], ['UNSIGNED_INT_SAMPLER_2D', '2d', 'r32ui']];
  const bosDoku = (tip) => { if (bos[tip]) return bos[tip]; const x = TUR.find(q => gl[q[0]] === tip); return x ? bos[tip] = G.doku({ tur: x[1], w: 1, h: 1, k: 1, bicim: x[2], filtre: 'en_yakin', kiyas: !!x[3] }) : null; };
  const ciz = (o) => {
    const P = G.prog.get(o.p); if (!P) return; G.kullan(P); const f = fb(o); if (f && !f.tam) return; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, 1, 1);
    for (const k in P.u) { const s = P.u[k]; if (s.birim < 0) continue; const d = bosDoku(s.tip); if (d) for (let j = 0; j < s.boy; j++) { gl.activeTexture(gl.TEXTURE0 + s.birim + j); gl.bindTexture(d.tur, d.d); gl.bindSampler(s.birim + j, null); } }
    G.vao(vao(o.v)); if (o.b) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl[o.b[0]], gl[o.b[1]], gl[o.b[2]], gl[o.b[3]]); gl.blendEquationSeparate(gl[o.b[4]], gl[o.b[5]]); } else gl.disable(gl.BLEND);
    gl.colorMask(!!(o.m & 1), !!(o.m & 2), !!(o.m & 4), !!(o.m & 8)); gl.drawArrays([gl.POINTS, gl.LINES, gl.TRIANGLES][o.t], 0, 3); cizilen++;
  };
  const E = {
    ilerle(n) { gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.depthMask(false); for (; n > 0 && i < KAYIT.length; n--, i++) ciz(KAYIT[i]); gl.disable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ZERO); gl.blendEquation(gl.FUNC_ADD); gl.colorMask(true, true, true, true); gl.depthMask(true); G.vao(null); G.bagla(null); gl.flush(); if (i >= KAYIT.length && !cit) cit = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); return KAYIT.length - i; },
    bitti: () => !!cit && gl.getSyncParameter(cit, gl.SYNC_STATUS) === gl.SIGNALED, kalan: () => KAYIT.length - i, get cizilen() { return cizilen; },
    topla() { for (const f of F.values()) gl.deleteFramebuffer(f); for (const v of V.values()) if (v !== G.bosVao) gl.deleteVertexArray(v); for (const t of dokular) gl.deleteTexture(t); for (const k in bos) G.sil(bos[k]); gl.deleteBuffer(tampon); if (cit) gl.deleteSync(cit); F.clear(); V.clear(); },
  };
  return E;
}
