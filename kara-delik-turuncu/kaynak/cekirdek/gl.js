// Küçük WebGL2 katmanı: program, doku, hedef, sabit blok, tam ekran geçişi.
// GLSL parçaları `parca(ad, kod)` ile kaydedilir, gölgelendiricide `#include <ad>` ile çağrılır.

import { kayitSar } from './isitma.js';
const PARCALAR = new Map();
export function parca(ad, kod) { PARCALAR.set(ad, kod); return kod; }
export const parcaVar = (ad) => PARCALAR.has(ad);

const BICIM = { // ad: [ic bicim, bicim, tip]
  r8: ['R8', 'RED', 'UNSIGNED_BYTE'], rg8: ['RG8', 'RG', 'UNSIGNED_BYTE'], rgba8: ['RGBA8', 'RGBA', 'UNSIGNED_BYTE'], srgb8: ['SRGB8_ALPHA8', 'RGBA', 'UNSIGNED_BYTE'],
  rgb10a2: ['RGB10_A2', 'RGBA', 'UNSIGNED_INT_2_10_10_10_REV'], r11f: ['R11F_G11F_B10F', 'RGB', 'HALF_FLOAT'],
  r16f: ['R16F', 'RED', 'HALF_FLOAT'], rg16f: ['RG16F', 'RG', 'HALF_FLOAT'], rgba16f: ['RGBA16F', 'RGBA', 'HALF_FLOAT'],
  r32f: ['R32F', 'RED', 'FLOAT'], rg32f: ['RG32F', 'RG', 'FLOAT'], rgba32f: ['RGBA32F', 'RGBA', 'FLOAT'],
  r32ui: ['R32UI', 'RED_INTEGER', 'UNSIGNED_INT'],
  d32f: ['DEPTH_COMPONENT32F', 'DEPTH_COMPONENT', 'FLOAT'], d24: ['DEPTH_COMPONENT24', 'DEPTH_COMPONENT', 'UNSIGNED_INT'], d16: ['DEPTH_COMPONENT16', 'DEPTH_COMPONENT', 'UNSIGNED_SHORT'],
};

function ac(kod, gorulen = new Set()) {
  return kod.replace(/^[ \t]*#include <([^>]+)>.*$/gm, (_, ad) => {
    if (gorulen.has(ad)) return '';
    gorulen.add(ad);
    if (!PARCALAR.has(ad)) throw new Error('GLSL parçası yok: ' + ad);
    return ac(PARCALAR.get(ad), gorulen);
  });
}

export function glKur(canvas, secenek = {}) {
  let gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false, ...secenek });
  if (!gl) throw new Error('WebGL2 yok'); if (globalThis.ISIT_KAYIT) gl = kayitSar(gl);
  { const e = gl.getExtension('WEBGL_provoking_vertex'); if (e) e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL); } // düz geçen değerler ilk köşeden: sürücü dizinleri her çizimde yeniden yazmaz
  const ek = {};
  for (const e of ['EXT_color_buffer_float', 'EXT_color_buffer_half_float', 'EXT_float_blend', 'OES_texture_float_linear', 'EXT_texture_filter_anisotropic', 'KHR_parallel_shader_compile', 'EXT_clip_control', 'WEBGL_multi_draw', 'EXT_disjoint_timer_query_webgl2', 'OES_draw_buffers_indexed', 'EXT_depth_clamp']) ek[e] = gl.getExtension(e);
  const G = { gl, ek, canvas, bloklar: {}, prog: new Map(), tersZ: !!ek.EXT_clip_control, aniso: ek.EXT_texture_filter_anisotropic ? Math.min(16, gl.getParameter(ek.EXT_texture_filter_anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1 };
  const bosVao = gl.createVertexArray();
  let etkin = null, bagliVao = null;

  // --- program ---------------------------------------------------------
  G.program = ({ ad = '?', vs, fs, tanim = {}, cikti = null }) => {
    vs = vs || 'out vec2 vUv; void main(){ vUv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(vUv*2.-1.,0.,1.); }';
    const bas = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DArray;precision highp samplerCube;precision highp sampler2DShadow;precision highp sampler2DArrayShadow;precision highp usampler2D;\n' + (G.tersZ ? '#define TERS_Z 1\n' : '') + Object.entries(tanim).filter(([, v]) => v !== false && v != null).map(([k, v]) => `#define ${k} ${v === true ? 1 : v}\n`).join('');
    const yap = (tip, kod) => { const s = gl.createShader(tip); const tam = bas + ac(kod); gl.shaderSource(s, tam); gl.compileShader(s); s.kod = tam; return s; };
    const v = yap(gl.VERTEX_SHADER, vs), f = yap(gl.FRAGMENT_SHADER, fs), p = gl.createProgram();
    gl.attachShader(p, v); gl.attachShader(p, f);
    if (cikti) gl.transformFeedbackVaryings(p, cikti, gl.INTERLEAVED_ATTRIBS);
    gl.linkProgram(p);
    const P = { p, ad, u: null, hazir: false }; { let k = ad + '|' + JSON.stringify(tanim); while (G.prog.has(k)) k += '~'; G.prog.set(k, P); globalThis.ISIT?.program(p, k); }
    P.bitti = () => P.hazir || !ek.KHR_parallel_shader_compile || gl.getProgramParameter(p, ek.KHR_parallel_shader_compile.COMPLETION_STATUS_KHR);
    P.kur = () => {
      if (P.hazir) return P;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        for (const s of [v, f]) if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          const g = gl.getShaderInfoLog(s); const satir = +(/ERROR: \d+:(\d+)/.exec(g) || [])[1] || 0; const L = s.kod.split('\n');
          throw new Error(`[${ad}] ${s === v ? 'köşe' : 'parça'} gölgelendirici hatası:\n${g}\n` + L.slice(Math.max(0, satir - 3), satir + 2).map((x, i) => (Math.max(0, satir - 3) + i + 1) + ': ' + x).join('\n'));
        }
        throw new Error(`[${ad}] bağlama hatası: ` + gl.getProgramInfoLog(p));
      }
      P.u = {}; let birim = 0;
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      const once = gl.getParameter(gl.CURRENT_PROGRAM); gl.useProgram(p);
      for (let i = 0; i < n; i++) {
        const b = gl.getActiveUniform(p, i), konum = gl.getUniformLocation(p, b.name); if (!konum) continue;
        const adi = b.name.replace(/\[0\]$/, ''), s = { konum, tip: b.type, boy: b.size, birim: -1 };
        if ([gl.SAMPLER_2D, gl.SAMPLER_3D, gl.SAMPLER_CUBE, gl.SAMPLER_2D_ARRAY, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_2D_ARRAY_SHADOW, gl.SAMPLER_CUBE_SHADOW, gl.UNSIGNED_INT_SAMPLER_2D, gl.INT_SAMPLER_2D].includes(b.type)) {
          s.birim = birim; if (b.size > 1) { gl.uniform1iv(konum, Array.from({ length: b.size }, (_, k) => birim + k)); birim += b.size; } else gl.uniform1i(konum, birim++);
        }
        P.u[adi] = s;
      }
      for (const [bAd, B] of Object.entries(G.bloklar)) { const k = gl.getUniformBlockIndex(p, bAd); if (k !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, k, B.nokta); }
      gl.useProgram(once); P.hazir = true; return P;
    };
    return P;
  };

  const HEDEF_TIP = { '2d': gl.TEXTURE_2D, dizi: gl.TEXTURE_2D_ARRAY, '3d': gl.TEXTURE_3D, kup: gl.TEXTURE_CUBE_MAP };
  G.kullan = (P) => { P.kur(); if (etkin !== P) { gl.useProgram(P.p); etkin = P; } return P; };
  G.ata = (P, o) => { // uniform değerleri; doku nesnesi, sayı ya da dizi
    G.kullan(P);
    for (const k in o) {
      const s = P.u[k]; if (!s) continue; const v = o[k];
      if (s.birim >= 0) {
        const d = Array.isArray(v) ? v : [v];
        for (let i = 0; i < d.length; i++) { gl.activeTexture(gl.TEXTURE0 + s.birim + i); gl.bindTexture(d[i].tur, d[i].d); gl.bindSampler(s.birim + i, d[i].orn || null); }
        continue;
      }
      const t = s.tip, a = (typeof v === 'number' || typeof v === 'boolean') ? null : v;
      if (t === gl.FLOAT) a ? gl.uniform1fv(s.konum, a) : gl.uniform1f(s.konum, +v);
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(s.konum, a);
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(s.konum, a);
      else if (t === gl.FLOAT_VEC4) gl.uniform4fv(s.konum, a);
      else if (t === gl.INT || t === gl.BOOL) a ? gl.uniform1iv(s.konum, a) : gl.uniform1i(s.konum, +v);
      else if (t === gl.UNSIGNED_INT) gl.uniform1ui(s.konum, v);
      else if (t === gl.INT_VEC2) gl.uniform2iv(s.konum, a);
      else if (t === gl.INT_VEC4) gl.uniform4iv(s.konum, a);
      else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(s.konum, false, a);
      else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(s.konum, false, a);
      else throw new Error('uniform tipi: ' + k);
    }
    return P;
  };

  // --- doku --------------------------------------------------------------
  G.doku = ({ tur = '2d', w, h = w, k = 1, bicim = 'rgba8', filtre = 'dogrusal', sarma = 'kenar', mip = false, veri = null, aniso = 1, kiyas = false, seviye = 0 }) => {
    const T = HEDEF_TIP[tur], [ic, bf, tp] = BICIM[bicim].map(x => gl[x]);
    const D = { d: gl.createTexture(), tur: T, w, h, k, bicim, ic, bf, tp, adTur: tur, mip };
    gl.activeTexture(gl.TEXTURE15); gl.bindTexture(T, D.d);
    const n = mip ? (seviye || Math.floor(Math.log2(Math.max(w, h))) + 1) : 1; D.seviye = n;
    if (T === gl.TEXTURE_2D || T === gl.TEXTURE_CUBE_MAP) gl.texStorage2D(T, n, ic, w, h); else gl.texStorage3D(T, n, ic, w, h, k);
    const lin = filtre === 'dogrusal';
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, mip ? (lin ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST_MIPMAP_NEAREST) : (lin ? gl.LINEAR : gl.NEAREST));
    gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, lin ? gl.LINEAR : gl.NEAREST);
    const s = { kenar: gl.CLAMP_TO_EDGE, tekrar: gl.REPEAT, ayna: gl.MIRRORED_REPEAT };
    const [sx, sy, sz] = Array.isArray(sarma) ? sarma : [sarma, sarma, sarma];
    gl.texParameteri(T, gl.TEXTURE_WRAP_S, s[sx]); gl.texParameteri(T, gl.TEXTURE_WRAP_T, s[sy]); if (T === gl.TEXTURE_3D) gl.texParameteri(T, gl.TEXTURE_WRAP_R, s[sz || sx]);
    if (aniso > 1 && G.aniso > 1) gl.texParameterf(T, ek.EXT_texture_filter_anisotropic.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, G.aniso));
    if (kiyas) { gl.texParameteri(T, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(T, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
    if (veri) G.dokuYaz(D, veri);
    return D;
  };
  G.dokuYaz = (D, veri, x = 0, y = 0, w = D.w, h = D.h, seviye = 0, z = 0, k = D.k) => {
    gl.activeTexture(gl.TEXTURE15); gl.bindTexture(D.tur, D.d); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (D.tur === gl.TEXTURE_2D) gl.texSubImage2D(D.tur, seviye, x, y, w, h, D.bf, D.tp, veri);
    else if (D.tur === gl.TEXTURE_CUBE_MAP) gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + z, seviye, x, y, w, h, D.bf, D.tp, veri);
    else gl.texSubImage3D(D.tur, seviye, x, y, z, w, h, k, D.bf, D.tp, veri);
  };
  // aynı dokuyu başka örnekleyiciyle bağlamak için: G.ornekle(doku, {kiyas:false, filtre:'en_yakin'})
  G.ornekle = (D, { kiyas = false, filtre = 'en_yakin' } = {}) => { const o = gl.createSampler(), f = filtre === 'dogrusal' ? gl.LINEAR : gl.NEAREST; gl.samplerParameteri(o, gl.TEXTURE_MIN_FILTER, f); gl.samplerParameteri(o, gl.TEXTURE_MAG_FILTER, f); gl.samplerParameteri(o, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(o, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.samplerParameteri(o, gl.TEXTURE_COMPARE_MODE, kiyas ? gl.COMPARE_REF_TO_TEXTURE : gl.NONE); return { ...D, orn: o }; };
  G.mipYap = (D) => { gl.activeTexture(gl.TEXTURE15); gl.bindTexture(D.tur, D.d); gl.generateMipmap(D.tur); };
  G.sil = (o) => { if (!o) return; if (o.f) gl.deleteFramebuffer(o.f); if (o.d) gl.deleteTexture(o.d); if (o.renkler) o.renkler.forEach(r => r.doku ? 0 : G.sil(r)); };

  // --- hedef (çerçeve tamponu) ---------------------------------------------
  // renkler: [doku | {doku, katman, yuz, seviye}], derinlik: doku | {doku, katman}
  G.hedef = ({ renkler = [], derinlik = null }) => {
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    const bagla = (nokta, r) => {
      const D = r.doku || r, sv = r.doku ? r.seviye || 0 : 0;
      if (D.tur === gl.TEXTURE_2D) gl.framebufferTexture2D(gl.FRAMEBUFFER, nokta, D.tur, D.d, sv);
      else if (D.tur === gl.TEXTURE_CUBE_MAP) gl.framebufferTexture2D(gl.FRAMEBUFFER, nokta, gl.TEXTURE_CUBE_MAP_POSITIVE_X + (r.yuz || 0), D.d, sv);
      else gl.framebufferTextureLayer(gl.FRAMEBUFFER, nokta, D.d, sv, r.katman || 0);
      return D;
    };
    let w = 0, h = 0;
    renkler.forEach((r, i) => { const D = bagla(gl.COLOR_ATTACHMENT0 + i, r); const sv = r.doku ? r.seviye || 0 : 0; w = Math.max(1, D.w >> sv); h = Math.max(1, D.h >> sv); });
    if (derinlik) { const D = bagla(gl.DEPTH_ATTACHMENT, derinlik); w = w || D.w; h = h || D.h; }
    gl.drawBuffers(renkler.length ? renkler.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
    const s = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (s !== gl.FRAMEBUFFER_COMPLETE) throw new Error('hedef eksik: 0x' + s.toString(16));
    return { f, w, h, renkler, derinlik, doku: renkler[0] && (renkler[0].doku || renkler[0]) };
  };
  G.bagla = (H) => { if (H) { gl.bindFramebuffer(gl.FRAMEBUFFER, H.f); gl.viewport(0, 0, H.w, H.h); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); } };
  G.vao = (v) => { gl.bindVertexArray(v); bagliVao = v; };
  // tam ekran geçişi: G.gecis(program, uniformlar, hedef)
  G.gecis = (P, o, H) => { if (H !== undefined) G.bagla(H); G.ata(P, o || {}); if (bagliVao !== bosVao) G.vao(bosVao); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  G.bosVao = bosVao;

  // --- sabit blok (std140, her alan vec4 ya da mat4) -------------------------
  // alanlar: [['uKam','vec4'], ['uSH','vec4',9], ['uG','mat4'], ...]
  G.blok = (ad, alanlar) => {
    let o = 0; const yer = {};
    for (const [a, t, n = 1] of alanlar) { yer[a] = { o, n: (t === 'mat4' ? 16 : 4) * n }; o += (t === 'mat4' ? 16 : 4) * n; }
    const veri = new Float32Array(o), tampon = gl.createBuffer(), nokta = Object.keys(G.bloklar).length;
    gl.bindBuffer(gl.UNIFORM_BUFFER, tampon); gl.bufferData(gl.UNIFORM_BUFFER, veri.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, nokta, tampon);
    const B = { ad, nokta, veri, yer, glsl: `layout(std140) uniform ${ad} {\n` + alanlar.map(([a, t, n]) => `  ${t} ${a}${n ? `[${n}]` : ''};`).join('\n') + '\n};\n',
      ata(a, v, kay = 0) { const y = yer[a]; if (!y) throw new Error('blok alanı yok: ' + a); veri.set(v, y.o + kay); return B; },
      yukle() { gl.bindBuffer(gl.UNIFORM_BUFFER, tampon); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, veri); } };
    G.bloklar[ad] = B; parca(ad, B.glsl); return B;
  };

  // --- ekran kartı süre ölçümü ---------------------------------------------
  const Z = ek.EXT_disjoint_timer_query_webgl2, bekleyen = []; G.sureler = {}; G.olcAcik = !!globalThis.OLC;
  G.olc = (ad, is) => {
    if (!G.olcAcik || !Z || G.olcIc) return is(); // iç içe ölçüm olmaz: içteki dıştakine sayılır
    const q = gl.createQuery(); G.olcIc = true; gl.beginQuery(Z.TIME_ELAPSED_EXT, q); let r; try { r = is(); } finally { gl.endQuery(Z.TIME_ELAPSED_EXT); G.olcIc = false; } bekleyen.push([ad, q]); return r;
  };
  G.olcTopla = () => {
    while (bekleyen.length) {
      const [ad, q] = bekleyen[0]; if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
      bekleyen.shift(); const ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); const s = G.sureler[ad] || (G.sureler[ad] = { en_az: 1e9, son: 0, ort: ms }); s.son = ms; s.ort += (ms - s.ort) * 0.1; s.en_az = Math.min(s.en_az, ms);
    }
  };
  return G;
}
