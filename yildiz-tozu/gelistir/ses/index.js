// Oyuncunun eli, tozun çizgiye değmesi ve ayın dolması aynı tebeşirden duyulur.
import el from '../../referans/tebesir/varlik/ses/el.m4a';
import sinif from '../../referans/tebesir/varlik/ses/yatak_bos.m4a';
import saat from '../../referans/tebesir/varlik/ses/saat.m4a';
import ilk from '../../referans/tebesir/varlik/ses/gecis_soru.m4a';
import uzak from '../../referans/tebesir/varlik/ses/yatak_delik.m4a';
import tel from '../../referans/tebesir/varlik/ses/yatak_suru.m4a';
import nefes from '../../referans/tebesir/varlik/ses/gecis_arpa.m4a';
import donus from '../../referans/tebesir/varlik/ses/gecis_donus.m4a';
import {Ortam,cevreSesleri,cevreKesitleri} from './ortam.js';
import {Temas} from './temas.js';

const varliklar = {el, ilk, sinif, saat, uzak, tel, nefes, donus, ...cevreSesleri};
const kesit = {tel:[8.52,2.65], nefes:[0,4.55], donus:[2.60,2.2], ...cevreKesitleri};
const bir = n => Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
const yer = x => (bir(x) - .5) * 1.34;
const zaman = () => performance.now() * .001;
const frekans = 587.3295;
const kip = [.5, .66742, .74915, 1, 1.12246, 1.33484, 1.49831, 2];
const bolmeler = [8,6,5,6,4,5,7];
// Aynı duvarın yansıması farklı boydaki camlarda farklı şiddette
// toplanır. Her bölümün çarpanı ve ona ait düzeltilmiş vurma gücü.
const govdeler = [
  [.998,1],[.751,.665],[.89,.60],[1.124,1],[1.248,.61],[.667,.895],[.998,1]
];
const hedef = (p, deger, t, sure = .022) => {
  p.cancelScheduledValues(t);
  p.setTargetAtTime(deger, t, sure);
};

// Birkaç örnek farkı olan çözücülerde de ilk darbenin başını bul.
function darbe(b, bas, esik) {
  const a = b.getChannelData(0), sr = b.sampleRate;
  for (let i = Math.round((bas - .08) * sr); i < (bas + .08) * sr; i++) {
    if (Math.abs(a[i]) > esik) return i;
  }
  return Math.round(bas * sr);
}

// Filmdeki cubuk_vur'un eğilme kipleri. İlk vuruşun ön kenarı her
// kipi ayrı uyarır. Aynı teması bir kez süzüp farklı boylarda dinleriz.
function tinla(c, b, i) {
  const sr = b.sampleRate, vurus = b.getChannelData(0);
  const ses = c.createBuffer(1, Math.ceil(sr * 1.55), sr), y = ses.getChannelData(0);
  for (const [carpan, guc, omur] of [[1,1,1.45],[2.757,.37,.46],[5.404,.19,.23],[8.933,.09,.15]]) {
    const w = 2 * Math.PI * frekans * carpan / sr;
    const r = Math.exp(-6.91 / (omur * sr)), a = 2*r*Math.cos(w), d = r*r;
    const g = guc * Math.sin(w);
    let p = 0, q = 0;
    for (let n = 0; n < Math.min(y.length, sr * omur * 1.1); n++) {
      const z = a*p - d*q + (n < 10 ? vurus[i+n] : 0);
      y[n] += g*z;
      q = p;
      p = z;
    }
  }
  let tepe = .001;
  for (let j = 0; j < y.length; j++) tepe = Math.max(tepe, Math.abs(y[j]));
  for (let j = 0; j < y.length; j++) y[j] /= tepe;
  return ses;
}

// Çözme, giriş aygıtını açmaz. İlk dokunuşta boşluk bırakmamak için önden yapılır.
async function hazirla(c) {
  const ses = {};
  await Promise.all(Object.entries(varliklar).map(async ([k, veri]) => {
    try {
      const b = await c.decodeAudioData(veri.slice().buffer);
      if (k === 'el') {
        const i = darbe(b,.25,.17);
        ses.fark = (i-2)/b.sampleRate-.25;
        ses.cam = tinla(c,b,i);
      }
      if (k === 'ilk') {
        const i = darbe(b,1.5,.22) - 72, boy = Math.round(.066*b.sampleRate);
        const u = c.createBuffer(1,boy,b.sampleRate);
        u.copyToChannel(b.getChannelData(0).subarray(i,i+boy),0);
        ses.ilk = u;
      } else if (kesit[k]) {
        const [bas,uzunluk] = kesit[k];
        const i = Math.round(bas*b.sampleRate), boy = Math.round(uzunluk*b.sampleRate);
        const u = c.createBuffer(b.numberOfChannels,boy,b.sampleRate);
        for (let j=0; j<b.numberOfChannels; j++)
          u.copyToChannel(b.getChannelData(j).subarray(i,i+boy),j);
        ses[k] = u;
      } else ses[k] = b;
    } catch { /* Eksik bir biçim oyunu ve diğer sesleri durdurmasın. */ }
  }));
  return ses;
}

export class Ses {
  constructor() {
    this.sessiz = false;
    this.sayac = 0;
    this.bolum = 0;
    this.sonDonus = this.sonGicir = this.sonZafer = -9;
    this.sonAkis = this.sonDol = this.sonCin = -9;
    this.sonGeri = this.sonGecis = this.sonYildiz = -9;
    this.tane = this.sonDoluluk = 0;
    this.kademe = -1;
    this._tohum = 371;
    const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
    if (Offline) {
      try { this._coz(new Offline(2,1,48000)); } catch {}
    }
    this.hazir ||= Promise.resolve();
  }

  _rast() {
    this._tohum = (Math.imul(1664525,this._tohum)+1013904223) >>> 0;
    return this._tohum / 4294967296;
  }

  _coz(c) {
    this.cozuluyor = true;
    this.hazir = hazirla(c).then(ses => {
      this.v = ses;
      this._kur();
    });
  }

  _baglam() {
    const Baglam = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (Baglam) {
      try { return new Baglam({latencyHint:'interactive'}); }
      catch { /* İzin gerekirse ilk dokunuşta yeniden dene. */ }
    }
  }

  // Yükleme sırasında yalnız çıkış aygıtını hazırla. Kullanıcı
  // dokunana kadar etkin bağlam, ses düğümü ve bağlantı kurulmaz.
  hazirla() {
    if (this.c || this.bekleyen) return;
    const c = this.bekleyen = this._baglam();
    if (!c) return;
    if (c.state==='running') c.suspend().catch(() => {});
    if (!this.cozuluyor) this._coz(c);
  }

  ac() {
    if (!this.c) {
      const bekleyen = this.bekleyen;
      this.bekleyen = null;
      this.c = bekleyen && bekleyen.state!=='closed' ? bekleyen : this._baglam();
      if (!this.c) return;
      if (bekleyen || this.c.state!=='running') this.c.resume().catch(() => {});
      if (!this.cozuluyor) this._coz(this.c);
      this._kur();
      return;
    }
    const c = this.c;
    if (c.state !== 'running') c.resume().catch(() => {});
  }

  _gain(hedef, g) {
    const a = this.c.createGain();
    a.gain.value = g;
    a.connect(hedef);
    return a;
  }

  _pan(hedef, x) {
    const p = this.c.createStereoPanner();
    p.pan.value = yer(x);
    p.connect(hedef);
    return p;
  }

  _kur() {
    const c = this.c, v = this.v;
    if (!c || !v || this.ana) return;
    // Ani üst üste vuruşlarda yalnızca tepeleri yumuşat. Ek gecikme yok.
    const limit = c.createWaveShaper();
    limit.curve = Float32Array.from({length:2049},(_,i) => {
      const x = Math.abs(i/512-2);
      return Math.sign(i-1024) * (x < .53 ? x : .53+.244*Math.tanh((x-.53)/.244));
    });
    limit.connect(c.destination);
    this.ana = this._gain(limit,this.sessiz ? 0 : .5);
    this.yakin = this._gain(this.ana,1);
    // Sıralar, cam ve arka duvar. Yansımalarda ince frekanslar önce söner.
    const duvar = c.createBiquadFilter();
    duvar.type = 'lowpass';
    duvar.frequency.value = 4400;
    duvar.Q.value = .35;
    this.odaYansima = this._gain(duvar,1);
    this.yakin.connect(this.odaYansima);
    this.parilti = this._gain(this.ana,1);
    this.parilti.connect(this._gain(duvar,1.78));
    for (const [ms,x,g,r] of [[8,.25,.145,0],[19,.87,.126,.35],[39,.05,.106,.48],[63,.78,.093,.44]]) {
      const d = c.createDelay(.1);
      d.delayTime.value = ms/1000;
      duvar.connect(d);
      d.connect(this._gain(this._pan(this.ana,x),g));
      if (r) d.connect(this._gain(d,r));
    }
    this.surtunme = this._gain(this.yakin,1);
    this.uc = this._pan(this.surtunme,.5);
    if (v.el) {
      this.cizgi = this._dongu(v.el,3.5+v.fark,2,this.uc,.34);
      this.kece = this._dongu(v.el,6+v.fark,2,this.uc,.4);
      this.kapak = c.createBiquadFilter();
      this.kapak.type = 'lowpass';
      this.kapak.frequency.value = 1210;
      this.kapak.Q.value = .32;
      this.kapak.connect(this.uc);
      this.tozPan = this._pan(this.surtunme,.5);
      const ince = c.createBiquadFilter();
      ince.type = 'highpass';
      ince.frequency.value = 2700;
      ince.Q.value = .25;
      ince.connect(this.tozPan);
      this.toz = this._dongu(v.el,3.5+v.fark,2,ince,1.58);
    }
    this.dolAlan = this._gain(this.ana,1);
    if (v.uzak) this.uzak = this._dongu(v.uzak,.125,16,this.dolAlan,2.83);
    if (v.sinif) this.sinif = this._dongu(v.sinif,.125,14,this.ana,0,1.27);
    if (v.saat) this.saat = this._dongu(v.saat,.125,2,this.ana,.58,1.65);
    if (this.bekle && zaman() - this.bekle.t < .4) this._dokun(this.bekle);
    this.bekle = null;
  }

  _dongu(b,bas,boy,hedef,ofset,guc=0) {
    const c = this.c, kaynak = c.createBufferSource();
    kaynak.buffer = b;
    kaynak.loop = true;
    kaynak.loopStart = bas;
    kaynak.loopEnd = bas + boy;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = .25;
    f.frequency.value = 14500;
    kaynak.connect(f);
    const duzey = this._gain(hedef,0);
    f.connect(duzey);
    kaynak.start(0,bas+ofset);
    if (guc) duzey.gain.setTargetAtTime(guc,c.currentTime,.27);
    return {g:duzey.gain,h: kaynak.playbackRate, f:f.frequency};
  }

  _ses(b,hedef,t,bas,boy,hiz,guc,gir=0,cik=0) {
    if (!b || guc < .00001 || (this.tebesirKapali && b===this.v.ilk)) return;
    const kaynak = this.c.createBufferSource(), kaz = this._gain(hedef,guc);
    kaynak.buffer = b;
    kaynak.playbackRate.value = hiz;
    kaynak.connect(kaz);
    const g = kaz.gain, sure = boy/hiz, son = t + sure;
    gir = Math.min(gir,sure*.93);
    cik = Math.min(cik,sure-gir);
    if (gir) {
      g.setValueAtTime(0,t);
      g.linearRampToValueAtTime(guc,t+gir);
    }
    if (cik) {
      g.setValueAtTime(guc,son-cik);
      g.linearRampToValueAtTime(0,son);
    }
    kaynak.start(t,bas,boy);
  }

  _tik(hedef,t,guc,hiz=1) {
    if (this.tebesirKapali && !this.el?.silgi) return;
    const n = Math.floor(this._rast()*12);
    this._ses(this.v.el,hedef,t,.248+n*.25+this.v.fark,.223,hiz*(.95+.1*this._rast()),guc,.0009,.009);
  }

  _taneler(hedef,t,guc,n) {
    if (this.tebesirKapali) return;
    for (let i = 0; i < n; i++) {
      const an = t + .008 + .14*((this._rast()+i)/n)**1.7;
      this._ses(this.v.el,hedef,an,3.64+this._rast()*1.57,.018,1.45+this._rast()*.7,guc*(.3+this._rast()),.0004,.007);
    }
  }

  _dokun(el) {
    const t = this.c.currentTime;
    this.uc.pan.setValueAtTime(yer(el.x),t);
    if (el.silgi && this.kapak) {
      this._tik(this.kapak,t,.23+.23*el.p,.49);
      this._ses(this.v.el,this.kapak,t,6.16+this._rast()+this.v.fark,.049,.72,.84,.005,.051);
      return;
    }
    if (!this.sayac++ && this.v.ilk)
      this._ses(this.v.ilk,this.uc,t,0,this.v.ilk.duration,1,.8,.0009,.023);
    else this._tik(this.uc,t,.59+el.p*.57,1.08-el.y*.13);
    this._taneler(this.uc,t,.15,4);
  }

  bas(x,y,basinc=.5,silgi=false) {
    this.ac();
    const el = this.el = {x:bir(x), y:bir(y), p:bir(basinc), silgi, t:zaman(), v:0, dx:0, dy:0, adim:0, yol:0, esik:.05+.17*this._rast()};
    if (this.cizgi) this._dokun(el);
    else this.bekle = el;
  }

  // El hızlanınca hem pürüzün perdesi hem parlaklığı artar.
  ciz(x,y,basinc=.5) {
    const el = this.el;
    if (!el || !this.cizgi) return;
    x = bir(x); y = bir(y);
    const t = this.c.currentTime, simdi = zaman(), dt = simdi-el.t;
    const oran = Math.min(2.3,Math.max(.43,(globalThis.innerWidth||1)/(globalThis.innerHeight||1)));
    const dx = (x-el.x)*Math.max(1,oran), dy = (y-el.y)*Math.max(1,1/oran);
    const d = Math.hypot(dx,dy);
    if (d < .00016 || (dt < .003 && el.yol > 0)) return;
    const hiz = d/Math.max(.008,Math.min(.075,dt));
    const v = el.v+(Math.min(hiz,4)-el.v)*(1-Math.exp(-Math.max(.009,dt)/.027));
    const donus = (dx*el.dx + dy*el.dy)/d;
    // Bazı telefonlar parmakla hafif dokunulduğunda da tam basınç verir.
    // Normal basıncın üstünde sürtünmenin artışını yavaşlat.
    const u = 1-Math.exp(-1.5*v), guc=bir(basinc);
    const p = .38+.83*guc-.39*Math.max(0,guc-.5);
    const dokum = .94+.13*Math.sin(21*x+47*y)+.065*Math.sin(138*x-62*y);
    const g = p*Math.pow(u,.52)*1.51*dokum;
    const egim = dy/d;
    hedef(this.uc.pan,yer(x),t,el.silgi ? .043 : .027);
    el.adim += d;
    if (el.silgi) {
      // Keçe ezilir ve arkadan gelir. Gidiş dönüşte tahta hafifçe vurur.
      this._akord(this.kece,t,1.88*g,.53+.71*Math.sqrt(u)+.052*egim,1130+3120*u,.018,.056+.051*u,.039);
      this._akord(this.cizgi,t,.125*g,.39+.23*u,775+1030*u,.023,.055,.04);
      if (el.yol>.027 && v>.09 && donus<-.12 && t-this.sonDonus>.128) {
        this._tik(this.kapak,t,.11+.082*p,.46+.075*this._rast());
        this.sonDonus = t;
      }
      if (el.adim>el.esik) {
        el.adim = 0;
        el.esik = .16+.23*this._rast();
        this._taneler(this.uc,t,.064*g,2);
      }
    } else {
      // Hızlı giderken iki hareket bildirimi arası açılırsa sürtünme
      // yavaş sönsün. Gerçek kalkışta bu zarf hemen kesilir.
      this._akord(this.cizgi,t,.94*g,.39+.95*Math.sqrt(u)+.068*egim,2500+9400*u,.009,.039+.073*u,.025+.043*u);
      this._akord(this.kece,t,.44*g,.48+.47*u,980+1470*u,.017,.068+.057*u,.049);
      if (el.yol>.025 && v>.12 && donus<.53 && t-this.sonDonus>.106) {
        this._tik(this.uc,t,.09+.11*p,.85+.37*this._rast());
        this.sonDonus = t;
      }
      if (el.adim>el.esik) {
        el.adim = 0;
        el.esik = .115 + .22*this._rast();
        if (v>.4 && t-this.sonGicir>1.6 && this._rast()<.22) {
          this._ses(this.v.el,this.uc,t,8.25+.30*Math.floor(this._rast()*4)+this.v.fark,.17,.79+.14*this._rast(),.2*p,.007,.06);
          this.sonGicir = t;
        } else this._taneler(this.uc,t,.18*g,2);
      }
    }
    el.x = x; el.y = y; el.dx = dx/d; el.dy = dy/d; el.v = v; el.t = simdi; el.yol += d;
  }

  _akord(k,t,kazanc,hiz,kesim,sure,son,sonum=sure*2) {
    if (this.tebesirKapali) {
      if (k===this.cizgi || k===this.temas?.giren || (k===this.kece && !this.el?.silgi)) kazanc = 0;
      else if (k===this.toz) kazanc *= .2;
    }
    hedef(k.h,hiz,t,.024);
    hedef(k.f,kesim,t,.021);
    hedef(k.g,kazanc,t,sure);
    k.g.setTargetAtTime(0,t+son,sonum);
  }

  birak() {
    const el = this.el;
    this.el = null;
    // Bazı dokunmatik aygıtlar izni ancak parmak ekrandan ayrılınca verir.
    if (this.c && this.c.state !== 'running') this.ac();
    if (!el || !this.cizgi) return;
    const t = this.c.currentTime;
    hedef(this.cizgi.g,0,t,el.silgi ? .018 : .007);
    hedef(this.kece.g,0,t,el.silgi ? .025 : .011);
    if (el.yol>.015) {
      if (el.silgi) {
        this._tik(this.kapak,t,.066,.55);
        this._taneler(this.uc,t,.093,2);
      } else {
        this._tik(this.uc,t,.11,1.26);
        this._taneler(this.uc,t,.19,3);
      }
    }
  }

  // Uç koptuğu anda sürtünme kesilir. Kırıntılar birbirinden
  // farklı yüksekliklerde, kısa aralıklarla tahtanın altına iner.
  kirildi(x=.5,ilk=true) {
    this.birak();
    if (!this.cizgi || !this.yakin) return;
    const t=this.c.currentTime;
    if (t-(this.kirikT??-1)<.19) return;
    this.kirikT=t;
    const p=this._pan(this.yakin,bir(x));
    this._tik(p,t,ilk?.72:.31,1.411);
    if (!ilk) return;
    this._tik(p,t+.019,.42,.646);
    this._taneler(p,t+.038,.29,5);
    this._tik(p,t+.171,.14,1.11);
    this._tik(p,t+.248,.074,1.32);
  }

  // Çizgi geri alınırken, genişliği kadar süren kısa bir keçe sürtmesi.
  geri(x=.5,uzunluk=.4) {
    if (!this.v?.el || !this.yakin || this.c.currentTime-this.sonGeri<.06) return;
    const t = this.sonGeri = this.c.currentTime, u = Math.sqrt(bir(uzunluk));
    const s = .11+.23*u, h = .83+.19*u;
    const pan = this._pan(this.yakin,x+.06*u);
    pan.pan.setValueAtTime(yer(x+.06*u),t);
    pan.pan.linearRampToValueAtTime(yer(x-.1*u),t+s);
    const f = this.c.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = .25;
    f.frequency.setValueAtTime(3400,t);
    f.frequency.exponentialRampToValueAtTime(1320,t+s);
    f.connect(pan);
    this._tik(f,t,.21,.49);
    this._ses(this.v.el,f,t,6.08+this.v.fark+this._rast()*1.35,s*h,h,1.47+.66*u,.021,.62*s);
    this._taneler(pan,t+s*.54,.11,2);
  }

  // Açılırken yazının toza dönüştüğü nefes, kapanırken filmin uzaydan
  // dönen tınısı. Önceki geçiş kesilirse iki ses üst üste binmez.
  gecis(x=.5,yon=1) {
    if (!this.ana) return;
    const t = this.sonGecis = this.c.currentTime, ac = yon>=0, s = 2.2;
    if (this.perde) hedef(this.perde.gain,0,t,.043);
    this.perde = this._gain(this.ana,1);
    const nokta = .5 + (bir(x)-.5)*.46;
    const pan = this._pan(this.perde,ac ? nokta : .5);
    pan.pan.setValueAtTime(ac ? yer(nokta) : 0,t);
    pan.pan.linearRampToValueAtTime(ac ? 0 : yer(nokta),t+1.73);
    const f = this.c.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = .24;
    const b = this.bolum;
    f.frequency.setValueAtTime(ac ? (b===4 ? 4100 : 1500) : 7700,t);
    f.frequency.exponentialRampToValueAtTime(ac ? (b===4 ? 890 : 6700) : 3800,t+1.23);
    f.connect(pan);
    if (ac) {
      const eslik = t-this.sonZafer<1.05;
      const v = this.v;
      // Kıyıya açılan pencere, kıyıdan yükseliş ve yörünge farklı
      // kaynakları öne çıkarır. Aynı üfleme yedi kez işitilmesin.
      if (b===0) {
        this._ses(v.nefes,f,t,0,s,1,eslik ? .46 : .62,.27,.72);
        if (!eslik) this._ses(v.nefes,f,t,2.31,s,1,.72,.72,.69);
      } else if (b===1) {
        const p = this._pan(this.perde,.76);
        p.pan.setValueAtTime(.36,t);
        p.pan.linearRampToValueAtTime(-.28,t+2.1);
        this._ses(v.su,p,t,3.61,2.024,.92,.51,.42,.68);
        this._ses(v.nefes,f,t,.03,1.716,.78,.28,.19,.92);
        // Sürünün iki ucundan sesleniş. Yakındaki kanat, kameranın
        // solundan sağına geçerken birkaç damla ve toz taşır.
        this._ses(v.marti,this._pan(this.perde,.209),t,.014,.922,.965,.065,.046,.37);
        this._ses(v.marti,this._pan(this.perde,.808),t+.29,.066,.862,1.112,.041,.089,.42);
        const ucus=this._pan(this.perde,.12);
        ucus.pan.setValueAtTime(-.62,t+.74);
        ucus.pan.linearRampToValueAtTime(.58,t+1.37);
        const hava=this.c.createBiquadFilter();
        hava.type='bandpass';
        hava.frequency.setValueAtTime(1480,t+.74);
        hava.frequency.exponentialRampToValueAtTime(498,t+1.41);
        hava.Q.value=.44;
        hava.connect(ucus);
        this._ses(v.su,hava,t+.7,2.56,.71,.94,.75,.324,.41);
        this._ses(v.el,hava,t+.82,6.87+v.fark,.23,.63,1.01,.149,.211);
      } else if (b===2) {
        this._ses(v.nefes,f,t,.09,1.496,.68,.483,.13,1.02);
        this._ses(v.su,f,t,1.18,1.628,.74,.426,.12,1.1);
      } else if (b===3) {
        this._ses(v.nefes,f,t,.038,2.64,1.2,.414,.29,.78);
        this._ses(v.el,f,t+.15,6.05+v.fark,1.83,.9,.655,.45,.69);
      } else if (b===4) {
        this._ses(v.kuyu,f,t,0,1.716,.78,.156,.41,.71);
        this._ses(v.nefes,f,t,.1,1.76,.8,.32,.19,.81);
      } else {
        this._ses(v.nefes,this._pan(f,.18),t,.48,1.76,.8,.286,.47,.66);
        this._ses(v.nefes,this._pan(f,.82),t+.12,.068,2.08,1,.337,.23,.86);
      }
    } else this._ses(this.v.donus,f,t,0,s,1,.39,.41,.39);
  }

  _cin(x,t,hiz,guc) {
    const b = this.v.cam;
    if (b) this._ses(b,this._pan(this.parilti,x),t,0,b.duration,hiz,guc,.001,.048);
  }

  ortam(alan={}) {
    if (Number.isInteger(alan.bolum) && alan.bolum>=0 && alan.bolum<bolmeler.length)
      this.bolum = alan.bolum;
    if (!this.ana) return;
    if (!this.hava && !(alan.kiyi || alan.uzay || alan.delik || alan.balina || alan.son)) return;
    (this.hava ||= new Ortam(this)).izle(alan);
  }

  yut(x,oran) {
    if (!this.ana || !(oran>0)) return;
    (this.hava ||= new Ortam(this)).yut(x,oran);
  }

  nefes(x,oran) {
    if (!this.ana || !(oran>0)) return;
    (this.temas ||= new Temas(this)).nefes(bir(x),oran);
  }

  kapi(giris,cikis,oran) {
    if (!this.ana || !(oran>0)) return;
    (this.temas ||= new Temas(this)).kapi(bir(giris),bir(cikis),oran);
  }

  oyuk(x,oran=1) {
    if (!this.ana || !(oran>0)) return;
    (this.temas ||= new Temas(this)).oyuk(bir(x),oran);
  }

  // Tebeşir vuruşu kavradığı an kısa bir temas. Silgi sesi yalnız silmede.
  kavra(x) {
    if(!this.ana||!this.v?.el)return
    const t=this.c.currentTime
    this._tik(this._pan(this.yakin,x),t,.158,1.086)
    this._cin(x,t+.015,1.873,.047)
  }

  // Annenin çağrısına kısa, daha ince bir karşılık. Kapılarda ses
  // ilk ağızdan başlar ve ikinci ağızdan çıktığı yöne kayar.
  yavru(x,hedef){
    if(!this.ana||!this.v?.inilti)return
    const t=this.c.currentTime
    if(t-(this.sonYavru??-7)<2.6)return
    this.sonYavru=t
    const p=this._pan(this.yakin,x)
    p.pan.setValueAtTime(yer(x),t)
    p.pan.linearRampToValueAtTime(yer(hedef),t+.89)
    this._ses(this.v.inilti,p,t,.79,2.16,1.492,.093,.105,.615)
    this._ses(this.v.inilti,p,t+.21,.81,1.92,1.44,.022,.144,.72)
  }

  // Rıhtımın kısa bir şapırtısı, tebeşirin denize değdiği noktada.
  dokunSu(x,guc) {
    if(!this.ana||!this.v.su)return;
    const t=this.c.currentTime;
    if(t-(this.sonSu??-1)<.229)return;
    this.sonSu=t;
    const h=.92+.36*this._rast();
    const p=this._pan(this.yakin,x);
    this._ses(this.v.su,p,t,4.314+this._rast()*.146,.365,h,.53+.49*bir(guc),.034,.204);
  }

  // Son cümledeki harfler, uzaktan gelen kısa tebeşir vuruşları.
  yazi({x,hiz,basili,boy}) {
    if(!this.cizgi||this.el||!basili)return;
    const t=this.c.currentTime,h=bir(hiz/27);
    hedef(this.uc.pan,yer(x),t,.049);
    if(t-(this.sonYazi??-1)>.104)this._tik(this.uc,t,.11*boy,.98+.18*h);
    this.sonYazi=t;
    this._akord(this.cizgi,t,(.23+.22*h)*boy,.64+.51*h,2350+3940*boy,.012,.021,.019);
  }

  // Yıldız, ayın kademeli doluşundan daha kısa ve parlak bir işaret.
  yildiz(x=.5,kademe=0) {
    if (!this.ana) return;
    const simdi = this.c.currentTime;
    const k = Math.max(0,Math.min(2,kademe|0));
    if (k===this.yildizNo && simdi-this.sonYildiz<.12) return;
    const t = this.sonYildiz = Math.max(simdi,this.sonYildiz+.086);
    this.yildizNo = k;
    // Yıldız çoğunlukla el en hızlıyken toplanır. Tahtayı o an
    // biraz geri al, yıldızın sesini yükseltmeye gerek kalmasın.
    hedef(this.surtunme.gain,.799,simdi,.013);
    this.surtunme.gain.setTargetAtTime(1,t+.157,.093);
    const h = [1.33484,1.49831,2][k];
    this._cin(x,t,h,.174+.011*k);
    this._cin(x-.06,t+.044,h*2.003,.058);
    this._cin(x+.07,t+.068,h*.501,.057);
    this._taneler(this._pan(this.parilti,x),t,.225,4);
  }

  // Tek tek tozlardan ses düğümü açmak yerine kayışın yoğunluğunu dinle.
  akis(x,oran,hiz) {
    if (!this.toz || !(oran>.0001)) return;
    const t = this.c.currentTime, r = bir(oran), u = bir(hiz), g = Math.sqrt(r);
    if (t-this.sonAkis > .28) {
      this.ilkAkis = t;
      this.tozPan.pan.setValueAtTime(yer(x),t);
      this._tik(this.tozPan,t,.14+.12*g,1.52);
      this._taneler(this.tozPan,t,.19,4);
      this._cin(x,t,2,.035);
    }
    hedef(this.tozPan.pan,yer(x),t,.05);
    const dalga = .94+.106*Math.sin(6.2*t+7*bir(x))+.043*Math.sin(17*t+9*r);
    const ilk = .81+.19*Math.exp(-(t-this.ilkAkis)*1.7);
    this._akord(this.toz,t,(.22+.24*u)*g*dalga*ilk,.68+.54*u,5500+5000*u*dalga,.038,.09);
    if (t>this.tane) {
      this._taneler(this.tozPan,t,.28*g,2+Math.floor(2*r));
      this.tane = t+.089+this._rast()*.14;
    }
    this.sonAkis = t;
  }

  dol(x,oran,doluluk) {
    if (!this.ana) return;
    const t = this.c.currentTime, d = bir(doluluk), r = bir(oran);
    if (d+.04 < this.sonDoluluk) this.kademe = -1;
    const basladi = t-this.sonDol > .45;
    this.sonDoluluk = d;
    if (!(r>.0001)) return;
    if (this.uzak && t-this.sonZafer>.26) {
      hedef(this.uzak.g,.42+.82*d+.21*Math.sqrt(r),t,.21);
      this.uzak.g.setTargetAtTime(0,t+.32,.53);
    }
    const n = bolmeler[this.bolum];
    const k = Math.round(7*Math.min(n-1,Math.floor(n*d))/(n-1));
    if (t-this.sonYildiz<.19) this.kademe = k;
    else if ((basladi || k>this.kademe) && t-this.sonCin>.117 && t-this.sonZafer>.25) {
      const guc = (basladi ? .128 : .079)+.053*Math.sqrt(r);
      this._cin(x,t,kip[k],guc);
      if (basladi) {
        this._cin(x-.06,t+.018,kip[k]*2,.54*guc);
        this._cin(x+.03,t+.009,kip[k]*2.997,.28*guc);
      }
      this._taneler(this._pan(this.parilti,x),t,.26,4);
      this.kademe = k;
      this.sonCin = t;
    }
    this.sonDol = t;
  }

  basari(x=.5,guc=1) {
    if (!this.ana || this.c.currentTime-this.sonZafer<.4) return;
    const t = this.sonZafer = this.c.currentTime, g = bir(guc);
    const [h,vurus] = govdeler[this.bolum], cam = vurus*g;
    this._cin(x,t,.501*h,.21*cam);
    this._cin(x,t+.013,1.003*h,.127*cam);
    this._cin(x-.11,t+.028,1.501*h,.101*cam);
    this._cin(x+.12,t+.071,2.005*h,.063*cam);
    this._taneler(this._pan(this.parilti,x),t,.35*g,9);
    if (this.v.tel) {
      const boy = Math.min(this.v.tel.duration,2.65*h);
      this._ses(this.v.tel,this.ana,t,0,boy,h,2.12*g,.28,.837*boy/h);
    }
    if (this.uzak) {
      hedef(this.uzak.g,2*g,t,.105);
      this.uzak.g.setTargetAtTime(0,t+.27,.56);
    }
    this.kademe = -1;
  }

  // Yalnız tebeşir: çizgi, yazı, vuruş ve tanecikler susar, dökülen toz fısıltıya iner.
  // Silginin keçesi, camın tınısı, deniz ve balinalar kalır.
  tebesir(kapali) {
    this.tebesirKapali = !!kapali;
    if (!kapali || !this.c) return;
    const t = this.c.currentTime;
    if (this.cizgi) hedef(this.cizgi.g,0,t,.012);
    if (this.kece && !this.el?.silgi) hedef(this.kece.g,0,t,.012);
  }

  sustur(evet=!this.sessiz) {
    this.sessiz = !!evet;
    if (this.ana) hedef(this.ana.gain,this.sessiz ? 0 : .5,this.c.currentTime,.021);
  }
}

export default Ses;
