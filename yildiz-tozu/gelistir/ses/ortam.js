// Sahneler arası hava ve uzaktan gelen olaylar. Geçişler görüntünün
// ağırlıklarını izler, uzun olayların kendi süresi ses saatinde akar.
import su from './rihtim.m4a';
import vapur from './vapur.m4a';
import marti from './marti.m4a';
import govde from './govde.m4a';
import inilti from './inilti.m4a';
import kuyu from '../../referans/tebesir/varlik/ses/gecis_delik.m4a';
import zil from '../../referans/tebesir/varlik/ses/gecis_zil.m4a';

export const cevreSesleri = {su,vapur,marti,govde,inilti,kuyu,zil};
export const cevreKesitleri = {kuyu:[6.91,1.756],zil:[.04,3.053]};
const kis = v => Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
const acil = x => Math.sin(kis(x)*Math.PI/2);
const panning = x => (kis(x)-.5)*1.34;

// Değişmeyen denetimler için her kare yeni bir ses olayı ekleme.
const sonDeger = new WeakMap();
function yaklas(p,v,t,hiz=.15) {
  if (!p || Math.abs(sonDeger.get(p)-v)<.00015) return;
  sonDeger.set(p,v);
  p.cancelScheduledValues(t);
  p.setTargetAtTime(v,t,hiz);
}

export class Ortam {
  constructor(ses) {
    this.s = ses;
    this.c = ses.c;
    this.v = ses.v;
    this.dis = ses._gain(ses.ana,1);
    this.su = ses._gain(this.dis,0);
    this.uzay = ses._gain(this.dis,0);
    this.balina = ses._gain(this.dis,0);
    this.sonOda = ses._gain(ses.yakin,0);
    this.tohum = 952;
    this.sonKare = this.sonYutma = this.sonCekis = this.sonZil = -15;
  }

  _rast() {
    this.tohum = (Math.imul(1664525,this.tohum)+1013904223) >>> 0;
    return this.tohum/4294967296;
  }

  _suz(hedef,hz,tur='lowpass') {
    const f = this.c.createBiquadFilter();
    f.type = tur;
    f.frequency.value = hz;
    f.Q.value = tur==='lowpass' ? .19 : .62;
    f.connect(hedef);
    return f;
  }

  _gec(b,hedef,t,x1,x2,g,h=1,giris=.06,cikis=.21) {
    if (!b) return;
    const p = this.s._pan(hedef,x1);
    p.pan.setValueAtTime(panning(x1),t);
    p.pan.linearRampToValueAtTime(panning(x2),t+b.duration/h);
    this.s._ses(b,p,t,0,b.duration,h,g,giris,cikis);
  }

  _kiyi(t,k,musait) {
    if (k<.02) {
      this.kiyida = false;
      return;
    }
    const s = this.s, v = this.v;
    if (!this.kiyida) {
      this.kiyida = true;
      this.vapurT = t+(this.sol ? .59+2.16*this._rast() : 1.08);
      this.martiT = t+(this.sol ? 4.22+3.75*this._rast() : 4.78);
      if (!this.sol && v.su) {
        this.sol = s._dongu(v.su,.25,9.15,s._pan(this.su,.155),1.29);
        this.sag = s._dongu(v.su,.25,9.15,s._pan(this.su,.85),5.91);
      }
    }
    // Taşların iki yanındaki su ayrı hızlarda akar. Dalgaların çakışması
    // her turda başka bir yerde olur. Uzak dalga daha koyu duyulur.
    if (this.sol) {
      const a = Math.sin(.89*t) + .5*Math.sin(.39*t+1.7);
      const b = Math.sin(.58*t+1.1)+.42*Math.sin(1.42*t);
      yaklas(this.sol.h,.79+.022*a,t,.65);
      yaklas(this.sag.h,1.03+.028*b,t,.65);
      yaklas(this.sol.f,3610+540*b,t,.53);
      yaklas(this.sag.f,5800+620*a,t,.45);
      yaklas(this.sol.g,.33+.052*a,t,.31);
      yaklas(this.sag.g,.254+.042*b,t,.33);
    }
    if (!musait || k<.39) return;
    if (t>=this.vapurT) {
      const x = .71+.11*this._rast(), g = .057+.012*this._rast(), h = .972+.052*this._rast();
      this._gec(v.vapur,this.su,t,x,x-.14,g,h);
      this._gec(v.vapur,this.su,t+1.35,.18,.28,g*.268,h*.997);
      this._gec(v.vapur,this.su,t+2.15,.87,.74,g*.144,h*.991);
      this.vapurT = t+23+18*this._rast();
      this.martiT = Math.max(this.martiT,t+3.44);
    } else if (t>=this.martiT) {
      const x = .11+.78*this._rast(), dx = x<.5 ? .095 : -.095, h = .88+.186*this._rast();
      const g = .079+.024*this._rast();
      this._gec(v.marti,this.su,t,x,x+dx,g,h);
      if (this._rast()<.72)
        this._gec(v.marti,this.su,t+.36+.17*this._rast(),x+dx,x+2*dx,.67*g,h*.935);
      this.martiT = t+9.27+14*this._rast();
      this.vapurT = Math.max(this.vapurT,t+1.89);
    }
  }

  _uzay(t,u,kuyu,balina,musait) {
    const s = this.s, v = this.v;
    if (u<.02) {
      this.boslukta = false;
      return;
    }
    if (!this.boslukta) {
      this.boslukta = true;
      this.nefesT = t+1.12;
      if (!this.derin && v.uzak) {
        this.derin = s._dongu(v.uzak,.125,16,this.uzay,3.63);
        this.toz = s._dongu(v.uzak,.125,16,this._suz(this.uzay,278,'highpass'),11.45);
        this.koyu = s._dongu(v.uzak,.125,16,this.uzay,8.07);
        if (v.el) this.esinti = s._dongu(v.el,6+v.fark,2,this._suz(this.uzay,164,'highpass'),.28);
      }
    }
    if (this.derin) {
      const a = Math.sin(.71*t)+.52*Math.sin(.263*t+1.7);
      const b = Math.sin(.32*t+1.28)+.38*Math.sin(.87*t+3.2);
      // Yıldız tozu sağa sola yayılırken, çekim artınca önce tizler söner.
      yaklas(this.derin.g,(.65+.095*a)*(1-.2*balina),t,.39);
      yaklas(this.derin.f,3850-2510*kuyu,t,.38);
      yaklas(this.toz.h,.782+.016*b,t,.85);
      yaklas(this.toz.g,(1.68+.35*b)*(1-.32*kuyu),t,.22);
      yaklas(this.toz.f,3900-1780*kuyu,t,.29);
      yaklas(this.koyu.g,(.52+.103*b)*kuyu,t,.41);
      yaklas(this.koyu.h,.86-.13*kuyu+.028*a,t,.41);
      yaklas(this.koyu.f,380+35*b,t,.39);
      // Küçük hoparlörde de çekimin basıncı hissedilsin. Tahtanın
      // alçak hışırtısı, ağır ağır değişen hava katmanına dönüşür.
      if (this.esinti) {
        yaklas(this.esinti.g,(.236+.07*kuyu+.036*a)*(1-.36*balina),t,.31);
        yaklas(this.esinti.h,.86-.082*kuyu+.106*b,t,.22);
        yaklas(this.esinti.f,1480-430*kuyu+145*a,t,.36);
      }
    }
    if (musait && t>=this.nefesT && u>.32 && balina<.21) {
      const h = .36+.21*this._rast(), p = s._pan(this.uzay,.2+.6*this._rast());
      const f = this._suz(p,1350-760*kuyu);
      s._ses(v.nefes,f,t,.073,1.83,h,.183,.86,1.63);
      this.nefesT = t+5.77+5.4*this._rast();
    }
  }

  _balina(t,b) {
    if (b<.035) {
      this.hayvan = false;
      return;
    }
    if (!this.hayvan) {
      this.hayvan = true;
      this.cagriT = t;
    }
    if (b<.14 || t<this.cagriT) return;
    const v = this.v, h = .93+.086*this._rast();
    // Uzak iniltinin iki yüzü. Alt gövde merkezde kalır, ince soluk
    // soldan sağa geçer. Karşı kıyıdaki yankı biraz geriden gelir.
    this._gec(v.govde,this.balina,t,.42,.55,.24,h,.34,.82);
    this._gec(v.inilti,this.balina,t+.24,.29,.71,.111,h*.945,.22,1.11);
    this._gec(v.inilti,this.balina,t+.68,.74,.51,.026,h*.914,.56,1.47);
    const f = this._suz(this.balina,1800);
    this.s._ses(v.nefes,f,t+.43,0,2.02,.53,.118,.72,1.95);
    this.cagriT = t+14.25+11*this._rast();
  }

  _zil(t,son) {
    if (son<.1) this.dondu = false;
    if (this.dondu || son<.62 || t-this.sonZil<10) return;
    this.dondu = true;
    this.sonZil = t;
    const f = this._suz(this.sonOda,1490);
    this._gec(this.v.zil,f,t+.62,.73,.72,.092,1,.095,.46);
  }

  _hatira(t,son,balina) {
    if (son<.1) this.hatirladi = false;
    if (this.hatirladi || son<.98 || balina<.08) return;
    this.hatirladi = true;
    // Silinen tahtanın arkasından tek bir uzak çağrı gelir. Ses,
    // silginin vuruşuna yer açar. Geriye oda saati kalır.
    const r = Math.sqrt(kis(balina)), v = this.v;
    this._gec(v.govde,this.sonOda,t,.48,.54,.122*r,.926,.26,1.68);
    this._gec(v.inilti,this.sonOda,t+.075,.34,.59,.103*r,1.056,.21,1.43);
    this._gec(v.inilti,this.sonOda,t+.423,.67,.41,.026*r,1.029,.31,1.61);
  }

  izle({kiyi=0,uzay=0,delik=0,balina=0,son=0}) {
    const t = this.c.currentTime, s = this.s;
    if (t-this.sonKare<.026) return;
    this.sonKare = t;
    const bit = kis(son), dis = 1-bit;
    const d = kis(delik)*dis, b = kis(balina)*dis;
    const k = kis(kiyi)*dis, u = Math.max(kis(uzay)*dis,.82*d,.68*b);
    const oda = 1-kis(k+Math.max(u,d,b));
    const vurgu = t-s.sonZafer<1.02 || t-s.sonYildiz<.56 || t-s.sonGecis<1.28;
    const el = s.el && performance.now()*.001-s.el.t<.17;
    const on = vurgu || el || t-this.sonYutma<.28 || t-s.sonDol<.29;
    const duzey = vurgu ? .6 : (on ? .74 : 1);
    yaklas(this.dis.gain,duzey,t,on ? .055 : .34);
    yaklas(s.sinif?.g,oda*(1.27-.19*bit),t,.195);
    yaklas(s.saat?.g,oda*oda*(1.65+.46*bit),t,.14);
    yaklas(s.odaYansima?.gain,.35+.65*oda,t,.22);
    yaklas(s.dolAlan?.gain,1-.78*u-.46*k*(1-u),t,.26);
    yaklas(this.su.gain,acil(k)*(1-.47*u),t,.134);
    yaklas(this.uzay.gain,acil(u),t,.187);
    yaklas(this.balina.gain,acil(b),t,.126);
    yaklas(this.sonOda.gain,acil(bit),t,.135);
    this._kiyi(t,k,!vurgu);
    this._uzay(t,u,d,b,!on);
    this._balina(t,b);
    this._zil(t,bit);
    this._hatira(t,bit,balina);
  }

  // Yutulan toz karanlık tarafa çekilir. Basınç azalınca kalın perde
  // incelir. Girdi durursa hem kayış hem çekiş kendiliğinden söner.
  yut(x,oran) {
    const r = Math.sqrt(kis(oran));
    if (r<.015 || !this.v.el) return;
    const t = this.c.currentTime, s = this.s;
    if (!this.cekis) {
      this.yutPan = s._pan(s.ana,x);
      this.cekis = s._dongu(this.v.el,6+this.v.fark,2,this.yutPan,1.2);
      this.cukur = s._gain(this.yutPan,0);
    }
    yaklas(this.yutPan.pan,panning(x),t,.073);
    if ((t-this.sonYutma>.28 || t>this.cekisT) && t-this.sonCekis>1.25) {
      const h = (1.46-.44*r)*(.964+.072*this._rast());
      this._gec(this.v.kuyu,this.cukur,t,.49,.5,.23,h,.21,.27);
      this.sonCekis = t;
      this.cekisT = t+2.79+2.53*this._rast();
    }
    s._akord(this.cekis,t,.76*r,1.13-.51*r,1750-1040*r,.037,.081,.065);
    const g = this.cukur.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(.31+.69*r,t,.061);
    g.setTargetAtTime(0,t+.175,.19);
    this.sonYutma = t;
  }
}
