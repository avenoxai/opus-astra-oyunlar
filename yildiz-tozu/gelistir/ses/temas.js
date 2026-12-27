// Bir tanecik kümesi bir ses verir. El hareketinden bağımsız olan
// zarf ve kapanışlar, görüntü duraklasa da ses saatinde tamamlanır.
const kis = x => Number.isFinite(x) ? Math.min(1,Math.max(0,x)) : 0;
const yer = x => (kis(x)-.5)*1.34;

export class Temas {
  constructor(s) {
    this.s = s;
    this.v = s.v;
    this.c = s.c;
    this.sonSoluk = this.sonGecit = this.sonTas = -12;
    this.kopukT = this.izT = 0;
  }

  _suz(hedef,hz,tur='lowpass') {
    const f = this.c.createBiquadFilter();
    f.type = tur;
    f.frequency.value = hz;
    f.Q.value = .32;
    f.connect(hedef);
    return f;
  }

  _kay(hedef,t,x,y,sure) {
    const p = this.s._pan(hedef,x);
    p.pan.setValueAtTime(yer(x),t);
    p.pan.linearRampToValueAtTime(yer(y),t+sure);
    return p;
  }

  // Soluk önce bir ağırlıkla başlar. Tanecikler yükselirken su dağılır,
  // son tanecik çıktıktan sonra havada bir süre ince serpinti kalır.
  nefes(x,oran) {
    const r = Math.sqrt(kis(oran));
    if (r<.01) return;
    const s = this.s, v = this.v, t = this.c.currentTime;
    const yeni = t-this.sonSoluk>.51;
    if (!this.soluk) {
      this.soluk = s._pan(s.ana,x);
      if (v.el) this.hava = s._dongu(v.el,6+v.fark,2,this.soluk,1.23);
      if (v.su) this.su = s._dongu(v.su,.25,9.15,this._suz(this.soluk,275,'highpass'),2.18);
    }
    if (yeni) {
      const p = this._kay(s.ana,t,x,x+.085,.72);
      const f = this._suz(p,840);
      f.frequency.setValueAtTime(840,t);
      f.frequency.exponentialRampToValueAtTime(4200,t+.32);
      f.frequency.exponentialRampToValueAtTime(1800,t+.79);
      s._ses(v.govde,p,t,1.09,1.18,1.28,.126,.07,.62);
      s._ses(v.nefes,f,t,.136,.97,1+.11*s._rast(),.394,.034,.59);
      s._ses(v.su,p,t+.025,2.16,.47,1.28,.322,.018,.214);
      this.kopukT = t+.33;
    }
    if (t>this.kopukT) {
      const p = s._pan(s.ana,x+.145*s._rast());
      s._ses(v.su,p,t,4.45+s._rast()*.89,.32,1.25+.44*s._rast(),.238*r,.03,.13);
      this.kopukT = t+.211+.319*s._rast();
    }
    this.soluk.pan.setTargetAtTime(yer(x+.036*r),t,.046);
    const dalga = .89+.075*Math.sin(7.2*t)+.066*Math.sin(17.21*t+.6);
    if (this.hava) s._akord(this.hava,t,.694*r*dalga,1.17+.66*r,1870+1340*r,.039,.14,.12);
    if (this.su) s._akord(this.su,t,.4*r,1.24+.51*r,2960+1220*r,.06,.17,.18);
    this.sonSoluk = t;
  }

  // İki ağız aynı anda açılmaz. İlk toz girerken kalın ses içeri
  // kıvrılır, öteki uçta biraz sonra kısa bir cam tınısı belirir.
  kapi(giris,cikis,oran) {
    const r = Math.sqrt(kis(oran));
    if (r<.01) return;
    const s = this.s, v = this.v, t = this.c.currentTime;
    const yol = Math.abs(giris-cikis);
    const sure = .073+.135*yol;
    if (!this.giris) {
      this.giris = s._pan(s.ana,giris);
      this.cikis = s._pan(s.ana,cikis);
      if (v.el) {
        this.giren = s._dongu(v.el,3.5+v.fark,2,this.giris,.85);
        this.cikan = s._dongu(v.el,6+v.fark,2,this.cikis,.87);
      }
    }
    if (t-this.sonGecit>.43) {
      const p = this._kay(s.ana,t,giris,cikis,sure);
      const f = this._suz(p,550);
      f.frequency.setValueAtTime(550,t);
      f.frequency.exponentialRampToValueAtTime(4850,t+sure+.06);
      s._ses(v.kuyu,p,t,.42,.68,1.61,.134,.042,.262);
      s._ses(v.nefes,f,t,.4,.59,1.34,.314,.03,.234);
      s._cin(cikis,t+sure,1.995,.076);
      s._taneler(this.cikis,t+sure,.178,4);
      this.izT = t+.37;
    }
    if (t>this.izT) {
      const p = this._kay(s.ana,t,giris,cikis,sure+.038);
      s._ses(v.el,p,t,6.12+s._rast()*1.44,.34,1.2+.4*s._rast(),.48*r,.042,.151);
      this.izT = t+.39+.51*s._rast();
    }
    this.giris.pan.setTargetAtTime(yer(giris),t,.062);
    this.cikis.pan.setTargetAtTime(yer(cikis),t,.062);
    if (this.giren) {
      s._akord(this.giren,t,.217*r,.33+.091*r,740+600*r,.041,.111,.083);
      s._akord(this.cikan,t,.52*r,1.94+.74*r,2760+860*r,.074,.157,.122);
    }
    this.sonGecit = t;
  }

  // Bir taşın hava ve gövde sesleri. Hızlı kümelerde üst üste binmesin.
  oyuk(x,oran) {
    const s = this.s, t = this.c.currentTime, r = kis(oran);
    if (r<.065 || t-this.sonTas<.257 || t-s.sonZafer<.7) return;
    this.sonTas = t;
    const v = this.v, h = 1.16-.43*r+.086*s._rast();
    const dx = x<.5 ? .155 : -.155;
    const p = this._kay(s.ana,t,x-dx,x+dx,.48/h);
    const f = this._suz(p,2600);
    f.frequency.setValueAtTime(2600,t);
    f.frequency.exponentialRampToValueAtTime(490,t+.57/h);
    s._ses(v.kuyu,f,t,.56,.704,h,.12*r,.085,.42/h);
    s._ses(v.nefes,f,t,.316,.521,h,.417*r,.045,.32/h);
    s._tik(f,t+.068,.105*r,.45*h);
  }
}
