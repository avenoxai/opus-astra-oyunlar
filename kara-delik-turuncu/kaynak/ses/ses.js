// Ses motoru kapısı. Kullanım: const S = sesKur(); her karede S.durum({...}); olayda S.olay({...}). Sayfa açılırken hazırlanır, ilk dokunuşta duyulur.
// Yol 1: AudioWorklet (güvenli bağlam). Yol 2: Web Worker + sıralı tamponlar (http telefon). Yol 3: aynı kod ana iş parçacığında.
import { dspKur } from './dsp.js'; import { malzemeKur } from './malzeme.js'; import { ortamKur } from './ortam.js'; import { muzikKur } from './muzik.js'; import { motorKur } from './motor.js'; import { otekiKur } from './oteki.js';
const cekirdek = () => `const kurHepsi=(fs,sec)=>{const D=(${dspKur})(fs);return (${motorKur})(D,(${malzemeKur})(D),(${ortamKur})(D),(${muzikKur})(D),sec,(${otekiKur})(D));};`;
const blobYol = (kod) => URL.createObjectURL(new Blob([kod], { type: 'text/javascript' }));
const WORKLET = `;registerProcessor('kara-ses',class extends AudioWorkletProcessor{constructor(o){super();this.m=kurHepsi(sampleRate,o.processorOptions);this.b=[new Float32Array(128),new Float32Array(128)];this.k=128;this.y=0;this.say=0;this.port.onmessage=e=>{for(const m of e.data)this.m.mesaj(m);};}
process(_,c){const t=Date.now(),[L,R]=c[0],n=L.length;if(n===128)this.m.blok(L,R||this.b[1]);else for(let i=0;i<n;i++){if(this.k>=128){this.m.blok(this.b[0],this.b[1]);this.k=0;}L[i]=this.b[0][this.k];if(R)R[i]=this.b[1][this.k];this.k++;}this.y+=Date.now()-t;this.say+=n;if(this.say>=sampleRate/2){this.port.postMessage({...this.m.olc(),yuk:this.y/500});this.y=0;this.say=0;}return true;}});`;
const ISCI = `;let m=null,l=new Float32Array(128),r=new Float32Array(128),y=0,s=0,fs=48000,gt=0,gk=0;onmessage=e=>{const d=e.data;if(d.kur){fs=d.kur;m=kurHepsi(d.kur,d.sec);return;}if(d.golge){for(const x of d.golge)m.mesaj(x);if(gt)gk+=Math.min(.3,(d.t-gt)/1000)*fs;gt=d.t;while(gk>=128){m.blok(l,r);gk-=128;}return;}if(d.al){const b=m.bantAl();postMessage({bant:b},b.say.concat(b.yan).filter(Boolean).map(q=>q.buffer));m=null;return;}if(d.m){for(const x of d.m)m.mesaj(x);return;}const L=new Float32Array(d.n),R=new Float32Array(d.n),t=performance.now();for(let i=0;i<d.n;i+=128){m.blok(l,r);L.set(l,i);R.set(r,i);}y+=performance.now()-t;s+=d.n;let o=null;if(s>=fs/2){o={...m.olc(),yuk:y/(s/fs*1000)};y=0;s=0;}postMessage({L,R,o},[L.buffer,R.buffer]);};`;

export function sesKur(secenek = {}) {
  const mobil = secenek.mobil ?? (matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent)), sec = { ses: mobil ? 22 : 40, tel: mobil ? 10 : 16, kipSinir: mobil ? 420 : 900, bant: mobil ? 2 : 1, dakika: mobil ? 6 : 10, ...secenek.motor };
  let ctx = null, gonder = null, kuyruk = [], sessiz = false, duzey = secenek.duzey ?? 1, golge = null, golgeK = [], ipucu = null, sonT = 0, kareSay = 0; const S = { calisiyor: false, kilitli: true, yol: '', olcum: {}, ctx: null }, kuru = !!globalThis.KURU; if (kuru) S.kayit = [];
  // Tarayıcı sesi ilk dokunuşa dek kilitler. O ana dek olan biteni gölge işçi sessizce banda yazar: ilk dokunuş geri sarma tuşu bile olsa geçmiş tersten duyulur.
  let ilkE = null, ilkEt = 0, uyS = 0; /* ses henüz kilitliyken basılan 'Oyna': kilit hemen açılırsa duyulur, geç açılırsa unutulur; hiçbir şey birikmez */ let ilkV = null, ilkVt = 0; /* ses henüz açılmadan gelen doğum vuruşu: kilit hemen ardından açılırsa duyulsun */ const yolla = (m) => { if (m[0] === 'v' && !S.calisiyor) { ilkV = m; ilkVt = performance.now(); } if (kuru) { S.kayit.push([kareSay / 60, m]); if (m[0] === 'd' || m[0] === 'g') kareSay++; } if (S.calisiyor) kuyruk.push(m); else if (golge) golgeK.push(m); };
  const bosalt = () => { if (S.calisiyor) { if (gonder && kuyruk.length) { gonder(kuyruk); kuyruk = []; } } else if (golge && golgeK.length) { golge.postMessage({ golge: golgeK, t: performance.now() }); golgeK = []; } };
  const golgeAc = () => { if (golge || mobil || kuru || golge === 0) return; try { golge = new Worker(blobYol(cekirdek() + ISCI)); golge.onerror = () => { golge.terminate(); golge = 0; }; golge.postMessage({ kur: ctx ? ctx.sampleRate : 48000, sec }); } catch { golge = 0; } };
  const acildi = () => { // bağlam gerçekten çalışmaya başladı
    if (S.calisiyor || !ctx || ctx.state !== 'running' || !gonder) return; S.kilitli = false; if (ipucu) { ipucu.style.opacity = 0; }
    const bitir = () => { S.calisiyor = true; kuyruk.push(['s', sessiz ? 0 : duzey]); if (ilkV && performance.now() - ilkVt < 700) kuyruk.push(ilkV); ilkV = null; if (ilkE && performance.now() - ilkEt < 900) kuyruk.push(['e', ilkE]); ilkE = null; for (const m of golgeK) if (m[0] !== 'o' && m[0] !== 'e' && m[0] !== 'm') kuyruk.push(m); golgeK = []; bosalt(); };
    if (golge) { const w = golge; w.onmessage = (e) => { const b = e.data.bant; w.terminate(); golge = 0; gonder([['b', b]], b.say.concat(b.yan).filter(Boolean).map(q => q.buffer)); bitir(); }; bosalt(); w.postMessage({ al: 1 }); } else bitir();
  };
  const ipucuYaz = () => { if (ipucu || kuru) return; ipucu = document.createElement('div'); ipucu.style.cssText = 'position:fixed;left:0;right:0;top:max(22px,env(safe-area-inset-top));text-align:center;font:500 15px "Avenir Next","Avenir","Segoe UI",Roboto,system-ui,sans-serif;letter-spacing:.04em;color:#fff;text-shadow:0 1px 10px rgba(0,0,0,.7);pointer-events:none;opacity:0;transition:opacity .6s'; ipucu.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" style="vertical-align:-3px;margin-right:.5em" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/></svg>' + (mobil ? 'Ses için parmağını bir kez kaldır' : 'Ses için tıkla'); document.body.appendChild(ipucu); requestAnimationFrame(() => requestAnimationFrame(() => { if (S.kilitli) ipucu.style.opacity = .9; })); };
  function isciKur(cikis, zorAna) { // sıralı tampon akışı
    const N = 2048, fs = ctx.sampleRate; let son = 0, bekleyen = 0, on = mobil ? .15 : .11, kopus = 0, al, iste;
    if (!zorAna) { const w = new Worker(blobYol(cekirdek() + ISCI)); w.onerror = (e) => { console.warn('ses işçisi: ' + e.message); w.terminate(); clearInterval(z); S.yol = 'ana'; isciKur(cikis, true); }; w.onmessage = (e) => al(e.data); w.postMessage({ kur: fs, sec }); gonder = (m, tr) => w.postMessage({ m }, tr || []); iste = () => w.postMessage({ n: N }); }
    else { const D = dspKur(fs), m = motorKur(D, malzemeKur(D), ortamKur(D), muzikKur(D), sec, otekiKur(D)), l = new Float32Array(128), r = new Float32Array(128); gonder = (q) => { for (const x of q) m.mesaj(x); }; iste = () => { const L = new Float32Array(N), R = new Float32Array(N); for (let i = 0; i < N; i += 128) { m.blok(l, r); L.set(l, i); R.set(r, i); } al({ L, R }); }; }
    al = ({ L, R, o }) => { bekleyen--; if (o) S.olcum = { ...o, kopus }; const t = ctx.currentTime; if (son < t + .004) { if (son > 0) { kopus++; on = Math.min(.36, on + .03); } son = t + .03; for (let i = 0; i < 256; i++) { L[i] *= i / 256; R[i] *= i / 256; } } const b = ctx.createBuffer(2, L.length, fs); b.getChannelData(0).set(L); b.getChannelData(1).set(R); const k = ctx.createBufferSource(); k.buffer = b; k.connect(cikis); k.start(son); son = Math.round((son + L.length / fs) * fs) / fs; };
    const besle = () => { bosalt(); if (ctx.state !== 'running') return; let u = 0; while (Math.max(son, ctx.currentTime) + bekleyen * N / fs < ctx.currentTime + on && u++ < 6) { bekleyen++; iste(); } }; const z = setInterval(besle, 20); S.besle = besle;
  }
  async function kur() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone sessiz anahtarı
    ctx = S.ctx = new AC({ latencyHint: 'interactive' }); const cikis = ctx.createGain(); S.cikis = cikis; cikis.connect(ctx.destination);
    if (ctx.audioWorklet && window.isSecureContext && secenek.yol !== 'isci' && secenek.yol !== 'ana') try {
      await ctx.audioWorklet.addModule(blobYol(cekirdek() + WORKLET)); const d = new AudioWorkletNode(ctx, 'kara-ses', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: sec }); d.port.onmessage = (e) => { S.olcum = e.data; }; d.onprocessorerror = (e) => console.error('ses işlemcisi durdu', e.message || ''); d.connect(cikis); gonder = (m, tr) => d.port.postMessage(m, tr || []); S.yol = 'worklet';
    } catch (e) { console.warn('worklet yok: ' + e.message); gonder = null; }
    if (!gonder) { S.yol = secenek.yol === 'ana' ? 'ana' : 'isci'; try { isciKur(cikis, S.yol === 'ana'); } catch { S.yol = 'ana'; isciKur(cikis, true); } }
    ctx.onstatechange = acildi; acildi();
  }
  let kurulum = null;
  // sayfa açılırken bağlam ve işlemci hazırlanır (sessiz); ilk dokunuş yalnız kilidi açar, ses o anda başlar
  S.hazirla = () => { if (!kurulum) kurulum = kur().catch(e => console.error('ses: ' + (e.stack || e))); return kurulum; };
  S.baslat = () => { S.hazirla(); if (ctx && ctx.state !== 'running') ctx.resume().then(acildi).catch(() => { }); return kurulum; };
  // {tur, tip:'darbe'|'kirik'|'yutul'|'titre', boy (m), siddet 0..1, pan -1..1, uzak (m), id (titre için), zorla (geri sararken de çal), bantsiz (geri sarma bandına yazılmaz)}
  S.olay = (o) => yolla(['o', o]);
  // her karede: {T, R, hizR (deliğin hızı m/s), evre (tam sayı), gece 0..1, beslenme 0..1, zaman: oyun saatinin hızı (1 olağan, 0,2 ağır çekim), o2: ikinci delik (oteki.js 'ileti')}
  S.durum = (d) => { if (S.kilitli && !kuru && d.T > .3 && d.T !== sonT) { golgeAc(); if (d.T > 1.5) ipucuYaz(); } sonT = d.T; yolla(['d', d]); bosalt(); };
  S.geriSar = (T, hiz, o2, R) => { yolla(['g', T, hiz, o2 || null, R || 0]); bosalt(); }; /* R: geri sararken ana düzey de deliğin boyuyla iner */
  S.ileri = (T, temiz) => { yolla(['i', T, temiz]); bosalt(); };
  // büyük an: {ortam, yan: kısma çarpanları, sure, gir, don (sn)}. e.ana: true olan olaylar kısılmaz
  S.kis = (d) => { yolla(['k', d]); };
  S.sus = (a = true) => { sessiz = a; yolla(['s', a ? 0 : duzey]); bosalt(); };
  S.duzey = (x) => { duzey = x; if (!sessiz) { yolla(['s', x]); bosalt(); } };
  S.motif = (ad) => { yolla(['m', ad]); bosalt(); }; // 'son': motifin karar sesi
  S.ekran = (tur) => { if (!S.calisiyor) { ilkE = tur; ilkEt = performance.now(); if (!kuru) return; } else if (ctx && ctx.state !== 'running') return; /* ses askıdaysa (arama, gizli sekme) kuyruğa girmez */ yolla(['e', tur]); bosalt(); }; // 'oyna' | 'kayip' | 'kazanc' | 'rekor' | 'geri' (muzik.js Ekran)
  S.uyari = (x) => { x = x > 0 ? Math.min(1, x) : 0; if (!x && !uyS) return; uyS = x; if (kuru || S.calisiyor && ctx.state === 'running') yolla(['u', x]); }; // her karede 0..1: öteki büyük ve yaklaşıyor; 0 olunca bir kez gider
  S.vuuum = (g = .4) => { yolla(['v', g]); bosalt(); };
  if (secenek.otomatik !== false) { for (const e of ['pointerdown', 'mousedown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, S.baslat, { passive: true, capture: true }); S.hazirla(); document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume().catch(() => { }); }); }
  return S;
}
