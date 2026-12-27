// Dünyanın üstüne çizilen ince işaretler: çekim halkası, yankının yolu, patlayan sayılar.
// Altın aile sensin, buz mavisi geçmişin, kızıl tehlike. Oyunun durumuna hiç dokunmaz.
import {GUCLER,YERLER} from './ayar.js'
import {boyYaz,RAKIP} from './gosterge.js'
import {PATI,patiYeri} from './pati.js'
import {kirp,kaydir,yumusak} from './bicim.js'
const {hypot,min,max,sin,cos,exp,atan2,abs,ceil,floor,random,PI}=Math,TAU=PI*2
const ALTIN='#ffcf7d',KOR='#ff9446',BUZ='#7fd0ff',KIZIL='#ff5a45',AK='#fff6e4',SOGUK='#c4d6ea',KOYU='#140a06'
// Zincir uzadıkça sıcaktan beyaza
const RAMPA=['#ffab55','#ffbd68',ALTIN,'#ffdf9f','#ffedc8',AK,'#ffffff']
const IZ=0,PATLA=1,PUAN=2,KIVIL=3,HALKA=4,PUF=5,YARIK=6
const HAVUZ=60
const serp=i=>{const v=sin(i*12.9898+4.1)*43758.5453;return v-floor(v)}
const YAZI='Superclarendon,Rockwell,"Roboto Slab","Noto Serif",Georgia,serif'

// Güç simgeleri, birim çember içinde tek çizgiyle
const simge={
  miknatis(c){c.moveTo(-.62,-.7);c.lineTo(-.62,.05);c.arc(0,.05,.62,PI,0,true);c.lineTo(.62,-.7);c.moveTo(-.24,-.7);c.lineTo(-.24,.05);c.arc(0,.05,.24,PI,0,true);c.lineTo(.24,-.7);c.moveTo(-.62,-.7);c.lineTo(-.24,-.7);c.moveTo(.62,-.7);c.lineTo(.24,-.7)},
  artci(c){c.moveTo(.24,0);c.arc(0,0,.24,0,TAU);for(const r of [.54,.86])for(const a of [-.6,PI-.6]){c.moveTo(cos(a)*r,sin(a)*r);c.arc(0,0,r,a,a+1.2)}},
  sabirli(c){c.moveTo(-.5,-.7);c.lineTo(.5,-.7);c.lineTo(-.5,.7);c.lineTo(.5,.7);c.closePath()},
  agiz(c){c.moveTo(.62,-.5);c.lineTo(-.08,0);c.lineTo(.62,.5);c.arc(0,0,.8,.68,TAU-.68);c.moveTo(.86,0);c.arc(.76,0,.1,0,TAU)},
  kol(c){c.moveTo(.2,0);c.arc(0,0,.2,0,TAU);for(const i of [-1,1]){c.moveTo(i*.92,0);c.lineTo(i*.4,0);c.moveTo(i*.62,-.22);c.lineTo(i*.4,0);c.lineTo(i*.62,.22)}},
  firlak(c){c.moveTo(-.75,.75);c.lineTo(.7,-.7);c.moveTo(.05,-.72);c.lineTo(.72,-.72);c.lineTo(.72,-.05);c.moveTo(-.8,.2);c.lineTo(-.4,-.2);c.moveTo(-.2,.8);c.lineTo(.2,.4)},
  kirici(c){c.moveTo(.75,0);c.arc(0,0,.75,0,TAU);c.moveTo(-.12,-.74);c.lineTo(.14,-.26);c.lineTo(-.18,.1);c.lineTo(.12,.74);c.moveTo(-.18,.1);c.lineTo(-.56,.26);c.moveTo(.14,-.26);c.lineTo(.5,-.3)},
  zincirci(c){for(const i of [-1,1]){c.moveTo(i*.32+.46,0);c.ellipse(i*.32,0,.46,.3,0,0,TAU)}},
  besle(c){c.moveTo(-.3,.35);c.arc(-.52,.35,.22,0,TAU);c.moveTo(.86,-.1);c.arc(.32,-.1,.54,0,TAU);c.moveTo(.32,-.36);c.lineTo(.32,.16);c.moveTo(.06,-.1);c.lineTo(.58,-.1)},
  kurma(c){c.moveTo(-.2,-.72);c.arc(0,0,.75,-1.84,2.7);c.moveTo(.1,-.98);c.lineTo(-.22,-.72);c.lineTo(.1,-.46);c.moveTo(0,-.34);c.lineTo(0,.05);c.lineTo(.3,.2)},
  hizli(c){c.moveTo(.2,-.85);c.lineTo(-.45,.12);c.lineTo(.02,.12);c.lineTo(-.2,.85);c.lineTo(.48,-.16);c.lineTo(0,-.16);c.closePath()},
  kaya(c){c.moveTo(-.85,.6);c.lineTo(-.6,-.1);c.lineTo(-.15,-.62);c.lineTo(.42,-.42);c.lineTo(.8,.15);c.lineTo(.88,.6);c.closePath();c.moveTo(-.15,-.62);c.lineTo(.06,-.02);c.lineTo(-.18,.6)}
}

export function ustcizimKur(oyun,motor,girdi){
  const s=oyun.s,A=oyun.A
  const tuval=document.createElement('canvas'),c=tuval.getContext('2d')
  tuval.id='ust'
  tuval.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none'
  document.getElementById('oyun').after(tuval)
  const telefon=matchMedia('(pointer:coarse)').matches||innerWidth<740

  // ---- Önceden çizilmiş ışıklar ----
  function isikYap(r,g,b){
    const k=document.createElement('canvas');k.width=k.height=64
    const q=k.getContext('2d'),a=q.createRadialGradient(32,32,0,32,32,32)
    a.addColorStop(0,`rgba(${r},${g},${b},1)`);a.addColorStop(.22,`rgba(${r},${g},${b},.5)`)
    a.addColorStop(.55,`rgba(${r},${g},${b},.12)`);a.addColorStop(1,`rgba(${r},${g},${b},0)`)
    q.fillStyle=a;q.fillRect(0,0,64,64)
    return k
  }
  const IS={altin:isikYap(255,196,110),mavi:isikYap(110,196,255),kizil:isikYap(255,74,52),ak:isikYap(255,244,224),kor:isikYap(255,130,50)}
  const nefes=document.createElement('canvas');nefes.width=96;nefes.height=54
  {
    const q=nefes.getContext('2d'),im=q.createImageData(96,54)
    for(let y=0;y<54;y++)for(let x=0;x<96;x++){
      const u=abs(x/95*2-1),v=abs(y/53*2-1),r=Math.pow(Math.pow(u,3.2)+Math.pow(v,3.2),1/3.2),i=4*(y*96+x)
      im.data[i]=226;im.data[i+1]=40;im.data[i+2]=26;im.data[i+3]=255*yumusak(.68,1.12,r)
    }
    q.putImageData(im,0,0)
  }

  // ---- Durum ----
  let W=1,H=1,K=1,B=1,oran=0        // K: çizgi kalınlığı birimi, B: yazı birimi
  let hx=0,hy=0,hr=1,yer=0,saat=0,akis=0
  let px=0,py=0,pz=0,pb=99
  const havuz=Array.from({length:HAVUZ},()=>({tip:-1,yas:0,om:1,on:0,x:0,y:0,z:0,a:0,b:0,r:0,renk:ALTIN,n:0,m:0,yazi:''}))
  const isaret=Array.from({length:14},()=>({o:null,tip:0,al:0,var:false,l:0,q:0}))
  const iz=Array.from({length:22},()=>({x:0,z:0,y:0,t:-9})) ;let izI=0,izT=0
  let taraT=0,kivilT=0,puanT=0,puanTop=0,yutKare=0,kirKare=0,esKare=0
  let zinN=0,zinSeker=0,zinAl=0,zinX=-999,zinY=0
  let kenar=0,devP=9,sarmal=9,sarmalPay=0,sokul=0,dev=9,sarSon=9,olumT=9,olumTip='',dolumTam=0,atisT=9,kazan=9,sarmaG=0,catT=-9
  const kutu=[]                    // tarama sonuçları, her taramada yeniden dolar

  // mercek.glsl egil() ile aynı sapmanın tersi: gerçek uzaklık -> görünen uzaklık (delik yarıçapı birimiyle)
  const buk=new Float32Array(62);let bukuk=true,bukCap=0
  function bukHazirla(){
    if(abs(s.cap/bukCap-1)<.03)return
    bukCap=s.cap
    const etki=1-.48*yumusak(.12,.96,s.cap)-.52*yumusak(4820,132000,s.cap)
    for(let i=0;i<62;i++){
      const b=i/5;let a=1,u=16
      for(let k=0;k<14;k++){
        const r=(a+u)/2,lens=kaydir(1.39,4.03,etki)/r*exp(-.128*(r-1)-.46*etki*yumusak(3.22,6.54,r))
        if(r-lens<b)a=r;else u=r
      }
      buk[i]=(a+u)/2
    }
  }
  // Öncelik düşükse dolu havuza giremez, yüksekse en yaşlı önemsizi çıkarır.
  function parca(tip,om,on){
    let en=null,ep=1e9
    for(const p of havuz){
      if(p.tip<0){en=p;break}
      const d=p.on*2-p.yas/p.om
      if(p.on<=on&&d<ep){ep=d;en=p}
    }
    if(!en)return null
    en.tip=tip;en.yas=0;en.om=om;en.on=on
    return en
  }
  function P(x,y,z){
    const a=motor.yansit(x,y,z)
    px=a[0]*W;py=a[1]*H;pz=a[2]
    pb=99
    if(bukuk){
      // Mercek yakındaki her şeyi dışarı iter; işaret nesnenin göründüğü yere düşsün.
      const dx=px-hx,dy=py-hy,l=pb=hypot(dx,dy)/hr
      if(l<11.9){const i=floor(l*5),f=l*5-i,r=buk[i]+(buk[i+1]-buk[i])*f,k=r/max(l,1e-4);px=hx+dx*k;py=hy+dy*k}
    }
    return pz<1&&pz>-1&&abs(a[0]-.5)<3&&abs(a[1]-.5)<3
  }
  // Bir çizgiyi ışıkla ver: geniş sönük hale, üstüne ince parlak çekirdek.
  function isikli(renk,kal,al,hale=1){
    if(al<=.004)return
    c.strokeStyle=renk
    if(hale){c.globalAlpha=al*.24*hale;c.lineWidth=kal*4;c.stroke()}
    c.globalAlpha=min(1,al);c.lineWidth=kal;c.stroke()
  }
  // Açık zeminde de okunsun diye altına çok hafif koyuluk
  function golge(kal,al){
    c.globalCompositeOperation='source-over'
    c.strokeStyle=KOYU;c.globalAlpha=al;c.lineWidth=kal;c.stroke()
    c.globalCompositeOperation='lighter'
  }
  function isik(im,x,y,r,al){
    if(al<=.004||r<.5)return
    c.globalAlpha=min(1,al);c.drawImage(im,x-r,y-r,r*2,r*2)
  }
  // Yere yatık halka ya da yay. gizle: deliğin arkasında kalan parça çizilmez.
  function yay(x,y,z,r,a0,a1,n,gizle=false){
    c.beginPath()
    let acik=false
    for(let i=0;i<=n;i++){
      const a=a0+(a1-a0)*i/n,sa=sin(a)
      if(!P(x+cos(a)*r,y,z+sa*r)||pb<1||(gizle&&sa<0&&hypot(px-hx,py-hy)<hr*1.02)){acik=false;continue}
      if(acik)c.lineTo(px,py);else{c.moveTo(px,py);acik=true}
    }
  }
  function yazdir(t,x,y,b,renk,al,kalin=900){
    if(al<=.01)return
    c.globalCompositeOperation='source-over'
    c.font=kalin+' '+b.toFixed(1)+'px '+YAZI
    c.globalAlpha=al*.88;c.strokeStyle='#1a0d08';c.lineWidth=max(2.5,b*.2);c.strokeText(t,x,y)
    c.globalAlpha=al;c.fillStyle=renk;c.fillText(t,x,y)
    c.globalCompositeOperation='lighter'
  }
  // Boy etiketi. Tek kural var: büyük olan küçüğü yutar. O yüzden boylar üstlerinde yazar.
  function etiket(t,x,y,b,renk,al){
    if(al<=.01)return
    c.globalCompositeOperation='source-over'
    c.font='900 '+b.toFixed(1)+'px '+YAZI
    const en=c.measureText(t).width*.5+b*.5
    x=min(W-en-6*B,max(en+6*B,x));y=min(H-b-6*B,max(b+6*B,y))
    c.globalAlpha=.8*al;c.fillStyle='#120b08'
    c.beginPath();c.roundRect(x-en,y-b*.72,en*2,b*1.44,b*.5);c.fill()
    c.globalAlpha=al;c.lineWidth=1.7*K;c.strokeStyle=renk;c.stroke()
    c.fillStyle=renk;c.fillText(t,x,y+b*.05)
    c.globalCompositeOperation='lighter'
  }
  // Deliğin boyu karanlığının içinde yazar, sığmıyorsa üstünde.
  function icYaz(d,x,y,r,renk,al){
    if(al<=.01)return
    const t=boyYaz(d)
    let b=min(r*.5,30*B)
    c.font='900 '+b.toFixed(1)+'px '+YAZI
    const en=c.measureText(t).width
    if(en>r*1.62)b*=r*1.62/en
    if(b<12.5*B){etiket(t,x,y-r-20*B,16*B,renk,al);return}
    c.globalCompositeOperation='source-over'
    c.font='900 '+b.toFixed(1)+'px '+YAZI;c.globalAlpha=al;c.fillStyle=renk;c.fillText(t,x,y-r*.2)
    c.globalCompositeOperation='lighter'
  }
  // Köşelerdeki sayılar, ortadaki terazi ve saat işaretlerin altında kalmasın.
  // Zincir sayısı ortadaki söz açıkken onun altına iner.
  const zinYer=x=>{const y=max(56*B,hy-hr*1.55-8*B);return y<305*B&&abs(x-W*.5)<430*B&&(baslikYazi??=document.getElementById('an')).classList.contains('acik')?305*B:y}
  const kose=(X,Y)=>Y<112*B&&(X<430*B||abs(X-W*.5)<92*B||X>W-380*B)?112*B:Y>H-160*B&&X>W-240*B?H-160*B:Y
  // Kadrajın dışındaki delik: kenarda boyuyla duran küçük bir delik ve ona bakan ok
  function kenarda(x,y,z,d,renk,im,nab){
    const g=B*(15+8*kirp(d/s.cap,.3,1.7)),pay=g*2+8*B,gor=P(x,y,z)
    if(gor&&px>-g&&py>-g&&px<W+g&&py<H+g)return false
    const cd=cos(s.kamera.don),sd=sin(s.kamera.don),ex=x-s.x,ez=z-s.z
    let u=gor?px-hx:ex*cd-ez*sd,v=gor?py-hy:(ez*cd+ex*sd)*.6
    const l=hypot(u,v)||1;u/=l;v/=l
    const t=min(u>0?(W-pay-hx)/u:u<0?(pay-hx)/u:1e9,v>0?(H-pay-hy)/v:v<0?(pay-hy)/v:1e9),X=hx+u*t,Y=kose(X,hy+v*t)
    isik(im,X,Y,g*2.7,.55*nab)
    c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#05060c'
    c.beginPath();c.arc(X,Y,g,0,TAU);c.fill();c.globalCompositeOperation='lighter'
    c.beginPath();c.arc(X,Y,g,0,TAU);isikli(renk,3.4*K,nab)
    c.beginPath();c.moveTo(X+u*g*1.3-v*g*.55,Y+v*g*1.3+u*g*.55);c.lineTo(X+u*g*1.95,Y+v*g*1.95);c.lineTo(X+u*g*1.3+v*g*.55,Y+v*g*1.3-u*g*.55)
    golge(6*K,.4);isikli(renk,3.6*K,nab)
    etiket(boyYaz(d),X-u*(g+30*B),Y-v*(g+20*B),16*B,renk,1)
    return true
  }
  const ramp=z=>RAMPA[min(RAMPA.length-1,floor(z/4))]
  const ekranBoy=(x,y,z,b)=>{ // dünyadaki bir boyun ekrandaki yarısı
    if(!P(x,y,z))return 0
    const ax=px,ay=py;P(x+b*.5,y,z);const r=hypot(px-ax,py-ay);px=ax;py=ay
    return r
  }

  // ---- Olaylar ----
  function patlat(o,x,y,z,boy,renk,on,om=.3){
    const p=parca(PATLA,om,on);if(!p)return
    p.x=x;p.y=y;p.z=z;p.r=boy;p.renk=renk;p.a=random()*TAU;p.n=on>2?9:6
  }
  function halkaAt(x,y,z,r0,r1,renk,om,on,kal=1.6){
    const p=parca(HALKA,om,on);if(!p)return
    p.x=x;p.y=y;p.z=z;p.a=r0;p.b=r1;p.renk=renk;p.m=kal
  }
  function sacil(n,x,y,z,hiz,renk,on,om=.45){
    if(!P(x,y,z))return
    const X=px,Y=py
    for(let i=0;i<n;i++){
      const p=parca(KIVIL,om*(.6+.6*random()),on);if(!p)return
      const a=TAU*(i+random()*.7)/n,v=hiz*(.5+.7*random())
      p.x=X;p.y=Y;p.a=cos(a)*v;p.b=sin(a)*v*.75;p.renk=renk;p.m=1.4;p.n=0
    }
  }
  function olay(o){
    const ad=o.ad
    if(ad==='yut'){
      yutKare++
      const renk=ramp(o.zincir),buyuk=o.ana||o.boy>.6
      zinN=o.zincir;zinSeker=1
      if(yutKare<=5||buyuk){
        const p=parca(IZ,buyuk?.34:.24,buyuk?3:2)
        if(p){p.x=o.x-s.x;p.z=o.z-s.z;p.y=o.y+(o.o.boy||0)*.3;p.a=1;p.renk=renk;p.m=kirp(o.boy,.25,1.1);p.n=random()<.5?-1:1}
        patlat(o,o.x,o.y+(o.o.boy||0)*.25,o.z,max(o.o.boy,s.cap*.22),renk,buyuk?3:2,buyuk?.4:.28)
      }
      if(o.ana)halkaAt(o.x,yer,o.z,s.cap*.4,s.cap*2.6,ALTIN,.6,4,2.4)
    }else if(ad==='kirinti'){
      if(++kirKare<=2){
        const p=parca(IZ,.17,0)
        if(p){p.x=o.x-s.x;p.z=o.z-s.z;p.y=o.y;p.a=.5;p.renk=KOR;p.m=.16;p.n=1}
      }
    }else if(ad==='esYut'){
      if(++esKare<=2){const p=parca(PUF,.35,1);if(p){p.x=o.x;p.y=s.esY-.4*s.esCap;p.z=o.z;p.r=kirp(o.boy,.2,1)*s.esCap*.6}}
    }else if(ad==='catlat'){
      const y=(o.y||yer)+o.boy*.3,r=o.es?BUZ:KOR
      const p=parca(YARIK,.45,3);if(p){p.x=o.x;p.y=y;p.z=o.z;p.r=o.boy;p.renk=r;p.n=o.o.id||7}
      if(!o.es&&saat-catT>.12){catT=saat;sacil(9,o.x,y,o.z,H*.3,KOR,2);if(!o.kir)halkaAt(o.x,yer,o.z,s.cap*.3,s.cap*1.5,AK,.28,3,2)}
    }else if(ad==='kir'){
      sacil(14,o.x,yer+o.boy*.3,o.z,H*.45,ALTIN,3,.6);halkaAt(o.x,yer,o.z,s.cap*.3,s.cap*2.4,KOR,.45,4,2.6)
    }else if(ad==='ikiEl'){
      sacil(16,o.x,yer+o.boy*.4,o.z,H*.5,AK,4,.7)
      halkaAt(o.x,yer,o.z,s.cap*.3,s.cap*3,ALTIN,.6,5,2.6);halkaAt(o.x,yer,o.z,s.cap*.1,s.cap*2.3,BUZ,.7,5,2.6)
    }else if(ad==='firlat'){atisT=0}
    else if(ad==='sar'){sarOgret=false;for(const p of havuz)p.tip=-1;for(const i of isaret){i.o=null;i.al=0}}
    else if(ad==='yankiDogdu')sarSon=0
    else if(ad==='birles'){
      sarmal=0;sarmalPay=kirp(o.pay)
    }else if(ad==='yankiSondu'){halkaAt(s.esX,yer,s.esZ,s.d0*.6,s.d0*.05,BUZ,.6,4,1.6)}
    else if(ad==='yetisti'){halkaAt(s.esX,yer,s.esZ,s.esCap*.5,s.esCap*3,o.buyuk?KIZIL:ALTIN,.6,5,2.2)}
    else if(ad==='buyume'){dev=0}
    else if(ad==='dev'){
      for(let i=0;i<3;i++)halkaAt(o.x,yer,o.z,s.cap*(.5+.3*i),s.cap*(6-1.5*i),i===1?AK:ALTIN,.9-.12*i,6,4.4-i)
      sacil(18,o.x,o.y,o.z,H*.75,ALTIN,5,.9);devP=0
    }
    else if(ad==='artci')halkaAt(o.x,yer,o.z,s.cap*.5,s.cap*2.6,ALTIN,.4,4,3)
    else if(ad==='kilpayi')kenar=1
    else if(ad==='gecti'){halkaAt(o.x,yer,o.z,s.esCap*.5,s.esCap*3.4,KIZIL,.7,5,3);halkaAt(s.x,yer,s.z,s.cap*2.4,s.cap*.7,KIZIL,.5,5,2)}
    else if(ad==='denk'){sacil(14,o.x,s.y,o.z,H*.45,AK,4,.5);halkaAt(o.x,yer,o.z,s.cap*.2,s.cap*2.6,AK,.4,4,2.6)}
    else if(ad==='ezil'){sacil(18,o.x,s.y,o.z,H*.5,KIZIL,4,.7);halkaAt(o.x,yer,o.z,s.cap*.3,s.cap*3,KIZIL,.5,5,3)}
    else if(ad==='tutun')halkaAt(o.x,yer,o.z,s.cap*2,s.cap*.6,ALTIN,.35,4,2.4)
    else if(ad==='rakip')halkaAt(o.x,yer,o.z,s.cap*3.4,s.cap*.8,KIZIL,.8,5,2.4)
    else if(ad==='rakipSilindi')halkaAt(o.x,yer,o.z,s.cap*1.4,s.cap*.05,BUZ,.7,5,2.4)
    else if(ad==='kopar'){sacil(20,o.x,s.y,o.z,H*.55,ALTIN,5,.7);halkaAt(o.x,yer,o.z,s.cap*.3,s.cap*3,AK,.45,5,3)}
    else if(ad==='rakipYut'){sarmal=0;sarmalPay=kirp(o.pay)}
    else if(ad==='calindi'){const p=parca(PUF,.4,2);if(p){p.x=o.x;p.y=o.y;p.z=o.z;p.r=s.cap*.5}}
    else if(ad==='tekElYetmez')halkaAt(s.x,s.y,s.z,s.cap*.7,s.cap*3.4,BUZ,.9,5,2.6)
    else if(ad==='pati'&&o.vurdu){sacil(12,o.x,s.y,o.z,H*.4,AK,4,.5);halkaAt(o.x,yer,o.z,s.cap*.3,s.cap*2.6,AK,.35,4,2.4)}
    else if(ad==='guc'){halkaAt(o.x,yer,o.z,s.d0*.2,s.d0*2.6,ALTIN,.6,5,2.4);sacil(12,o.x,s.y,o.z,H*.35,ALTIN,4,.6)}
    else if(ad==='zincirBitti')zinSeker=0
    else if(ad==='ol'){olumT=0;olumTip=o.neden}
    else if(ad==='kazandi')kazan=0
  }
  function yeniTur(){
    for(const p of havuz)p.tip=-1
    for(const i of isaret){i.o=null;i.al=0}
    for(const i of iz)i.t=-9
    zinN=0;zinAl=0;kenar=0;sarmal=dev=sarSon=olumT=atisT=kazan=9;puanTop=0;puanT=0;taraT=0
  }

  // ---- Çekim alanı ve fırlatma oku ----
  const azami=()=>A.hiz*s.d0*Math.pow(s.cap/s.d0,A.hizUs)*(s.guc.hizli?1.24:1)
  // Bırakınca varılacak yaklaşık uzaklık, oyun.js firlat() ile aynı sayılar
  function atimYolu(){
    const g=(.42+.58*s.dolum)*(s.guc.firlak?1.35:1)
    const v=A.firlat*s.d0*Math.pow(s.cap/s.d0,A.hizUs)*g
    const tau=A.agirlik*(.75+.5*min(1.6,s.cap/s.d1)),T=A.atilmaSure*g,e=exp(-T/(tau*3.2))
    return v*tau*3.2*(1-e)+v*e*tau
  }
  const kolBoyu=()=>A.kol*(s.guc.kol?1.5:1)*min(s.cap,s.d0*3.2)
  function cekimCiz(dt){
    const k=s.cekim
    if(k<.02)return
    const d=s.cap,R=.65*d+k*kolBoyu(),ic=.5*d
    // Menzil sınırı
    yay(s.x,yer,s.z,R,0,TAU,64)
    golge(3.6*K,.3*k);isikli(ALTIN,1.5*K,.85*k)
    // İçeri akan halkalar, deliğe yaklaştıkça hızlanır
    for(let i=0;i<3;i++){
      const f=(akis*.9+i/3)%1,r=R-(R-ic)*f*f
      yay(s.x,yer,s.z,r,0,TAU,44)
      isikli(ALTIN,(.8+.9*f)*K,.6*k*sin(PI*min(1,f*1.08)),0)
    }
    // Sarmal çizgiler
    c.beginPath()
    for(let i=0;i<18;i++){
      const v=akis*1.25+serp(i),f=v%1,a0=(i+floor(v)*7.3)*2.39996
      let acik=false
      for(let j=0;j<5;j++){
        const g=min(1,f+j*.035),e=g*g,r=R*.98-(R*.98-ic)*e,a=a0+e*1.15
        if(!P(s.x+cos(a)*r,yer+.1*d*e,s.z+sin(a)*r)){acik=false;continue}
        if(acik)c.lineTo(px,py);else{c.moveTo(px,py);acik=true}
      }
    }
    isikli(RAMPA[3],1.5*K,.85*k)
    // Dolum: baktığın yönden iki yana açılıp arkada birleşir
    if(s.basili){
      const y=atan2(s.yonZ,s.yonX),a=PI*s.dolum,tam=s.dolum>=1
      if(tam&&dolumTam<=0)dolumTam=1e-3
      const vur=tam?.75+.25*sin(saat*17):1,r=R
      yay(s.x,yer,s.z,r,y-a,y+a,44)
      golge(6*K,.22);isikli(tam?AK:ALTIN,(2.2+1.2*s.dolum)*K,.9*vur)
      okCiz(y,d)
    }
    // Yanan kütle kenardan kaçar
    kivilT-=dt*k
    if(kivilT<0){
      kivilT=.055
      const p=parca(KIVIL,.3+.35*random(),0)
      if(p){
        const a=random()*TAU,v=hr*(1.2+1.6*random())
        p.x=hx+cos(a)*hr*1.9;p.y=hy+sin(a)*hr*1.6
        p.a=(cos(a)-sin(a)*.9)*v;p.b=(sin(a)+cos(a)*.9)*v-hr*.4;p.renk=random()<.4?ALTIN:KOR;p.m=1.5;p.n=0
      }
    }
  }
  function okCiz(y,d){
    if(s.dolum<.12)return
    const u=cos(y),v=sin(y),bas=1.25*d,son=max(bas+.35*d,atimYolu()),al=yumusak(.1,.4,s.dolum)
    if(!P(s.x+u*bas,yer,s.z+v*bas))return
    const ax=px,ay=py
    if(!P(s.x+u*son,yer,s.z+v*son))return
    const bx=px,by=py
    c.setLineDash([7*K,8*K]);c.lineDashOffset=-saat*90*K
    c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by)
    golge(3.4*K,.2*al);isikli(ALTIN,1.5*K,.6*al,0)
    c.setLineDash([])
    // Uç: yere yatık ok başı
    const w=.24*d+.05*(son-bas)
    c.beginPath()
    P(s.x+u*(son-w)-v*w,yer,s.z+v*(son-w)+u*w);c.moveTo(px,py)
    c.lineTo(bx,by)
    P(s.x+u*(son-w)+v*w,yer,s.z+v*(son-w)-u*w);c.lineTo(px,py)
    golge(5*K,.22*al);isikli(s.dolum>=1?AK:ALTIN,2.3*K,.95*al)
  }
  function izCiz(dt){
    atisT+=dt
    if(s.atilma>0&&saat-izT>.013){izT=saat;const p=iz[izI=(izI+1)%iz.length];p.x=s.x;p.y=s.y;p.z=s.z;p.t=saat}
    const om=.34
    if(saat-iz[izI].t<om){
      // Sivrilen şerit: iki kenar tek dolgu
      const n=iz.length;let say=0
      const sol=[],sag=[]
      let ox=hx,oy=hy
      bukuk=false
      for(let i=0;i<n;i++){
        const p=iz[(izI-i+n)%n],yas=(saat-p.t)/om
        if(yas>=1||!P(p.x,p.y,p.z))break
        const dx=px-ox,dy=py-oy,l=hypot(dx,dy)
        if(l<1.5)continue
        if(!say&&hypot(px-hx,py-hy)<hr*1.05){ox=px;oy=py;continue}
        const w=hr*1.05*(1-yas)*(1-i/n);sol.push(px-dy/l*w,py+dx/l*w);sag.push(px+dy/l*w,py-dx/l*w)
        ox=px;oy=py;say++
      }
      if(say>1){
        // Yumuşak plazma bulutu, içinde üç ince tel
        for(let i=0;i<sol.length;i+=2){
          const f=1-i/sol.length,mx=(sol[i]+sag[i])/2,my=(sol[i+1]+sag[i+1])/2,w=hypot(sol[i]-mx,sol[i+1]-my)
          isik(IS.kor,mx,my,w*2.3+4*K,.5*f);isik(IS.altin,mx,my,w*1.1+2*K,.5*f*f)
        }
        for(const [g,al,renk] of [[.7,.6,KOR],[-.7,.6,KOR],[0,.9,AK]]){
          c.beginPath()
          for(let i=0;i<sol.length;i+=2){
            const mx=(sol[i]+sag[i])/2,my=(sol[i+1]+sag[i+1])/2,x=mx+(sol[i]-mx)*g,y=my+(sol[i+1]-my)*g
            if(i)c.lineTo(x,y);else c.moveTo(x,y)
          }
          isikli(renk,(g?1.3:1.8)*K,al)
        }
      }
    }
    // Önde sıkışan yay
    bukuk=false
    if(s.atilma>0){
      const y=atan2(s.vz,s.vx),al=yumusak(0,.35,s.atilma)
      for(let i=0;i<2;i++){
        yay(s.x,s.y,s.z,s.cap*(1.18+.2*i),y-.95+.2*i,y+.95-.2*i,16)
        isikli(i?ALTIN:AK,(2.4-i)*K,al*(.85-.4*i))
      }
    }
    bukuk=true
    if(atisT<.25){
      const u=atisT/.25
      yay(s.x,yer,s.z,s.cap*(.7+1.5*u),0,TAU,40,true);isikli(ALTIN,2*K*(1-u)+.5,.6*(1-u))
    }
  }

  // ---- Yenebilirlik ----
  function taraYap(){
    kutu.length=0
    const d=s.cap,a=oyun.agizCap(),men=(.65*d+kolBoyu())*1.6
    oyun.tara(o=>{
      const kaba=men+o.boy
      if(!o.kat&&o!==oyun.kur.tram&&(abs(o.x-s.x)>kaba||abs(o.z-s.z)>kaba))return
      const q=oyun.esikOran(o)/a,l=oyun.mesafe(o,s.x,s.z)
      if(q<=1){
        if(l>men||(o.boy<d*A.kirinti&&!o.ana))return
        kutu.push({o,tip:0,l,q})
      }else{
        if(q>A.enBuyukKat)return
        const ker=l-.36*min(o.boy,1.6*d)
        if(ker>(o.catlak>0?men*1.2:1.7*d))return
        kutu.push({o,tip:1,l:max(0,ker)*(o.catlak>0?.4:1),q})
      }
    })
    kutu.sort((x,y)=>x.l-y.l)
    if(kutu.length>14)kutu.length=14
    for(const i of isaret){i.var=false;for(const k of kutu)if(k.o===i.o){i.var=true;i.tip=k.tip;i.l=k.l;i.q=k.q;k.o=null;break}}
    for(const k of kutu)if(k.o)for(const i of isaret)if(!i.var&&i.al<.05){i.o=k.o;i.tip=k.tip;i.l=k.l;i.q=k.q;i.var=true;i.al=0;break}
  }
  function isaretCiz(dt){
    const dur=s.sarma||s.bitti||s.buyume
    taraT-=dt
    if(taraT<=0&&!dur){taraT=.07;taraYap()}
    const d=s.cap,men=(.65*d+kolBoyu())*1.6
    for(const i of isaret){
      const o=i.o
      if(!o)continue
      if(o.bas!==Infinity){i.o=null;i.al=0;continue}
      const hedef=i.var&&!dur?1:0
      i.al+=(hedef-i.al)*min(1,dt*(hedef?9:14))
      if(!hedef&&i.al<.03){i.o=null;i.al=0;continue}
      if(i.tip===0){
        // Sığar: tabanında deliğe bakan sıcak yay. Çekince koptukça halkaya tamamlanır.
        const kopma=s.t-o.gerT<.2?kirp(o.ger):0
        const y=atan2(s.z-o.z,s.x-o.x),r=.7*min(o.boy,1.5*d),a=.75+(PI-.75)*kopma
        const al=i.al*(.38+.5*(1-kirp(i.l/men))+.3*kopma)
        yay(o.x,o.y+.02*d,o.z,r,y-a,y+a,kopma?20:10)
        golge((3.2+kopma)*K,.32*al);isikli(kopma>.5?AK:ALTIN,(1.6+1.1*kopma)*K,al,1)
      }else buyukCiz(i,o,d)
    }
  }
  function buyukCiz(i,o,d){
    const r=.54*min(o.boy,2.6*d),a=oyun.agizCap(),kor=o.catlak>0
    // Ok bu gövdeye bakıyorsa halka ısınır: fırlarsan çarpacaksın demek.
    let nisan=0
    if(s.basili&&s.dolum>.12){
      const dx=o.x-s.x,dz=o.z-s.z,l=hypot(dx,dz)||1,bak=(dx*s.yonX+dz*s.yonZ)/(l*(hypot(s.yonX,s.yonZ)||1))
      if(bak>cos(min(1.2,atan2(r+.5*d,l)))&&l-r<atimYolu()+.5*d)nisan=1
    }
    const al=i.al*(nisan?.85:.2+.35*(1-kirp(i.l/(1.7*d))))
    if(s.t-o.gerT<.2&&o.ger>.04)bagCiz(o,s.x,s.z,s.cap,kirp(o.ger/.62),ALTIN,yer)
    c.setLineDash([5*K,6*K]);c.lineDashOffset=nisan?-saat*40*K:0
    yay(o.x,o.y+.02*d,o.z,r,0,TAU,30)
    golge(2.6*K,.22*al);isikli(nisan?KOR:SOGUK,(nisan?1.8:1.1)*K,al,nisan?1:.4)
    c.setLineDash([])
    const deg=s.t-o.gerT<.3||i.l<.4*d
    if(!kor&&!nisan&&!deg)return
    const b=min(ekranBoy(o.x,o.y+o.boy*.42,o.z,min(o.boy,2.6*d)),H*.2),X=px,Y=py
    if(kor&&b>2)yarikCiz(X,Y,b*.8,o.id,KOR,i.al*(.62+.2*sin(saat*5+o.id)),kirp(o.catlak/.6,.35,1))
    // Yutmak için gereken boy üstünde yazar. Her çarpışta çatlar, sayı küçülür.
    if(o===s.hedef||!P(o.x,o.y+.5*min(o.boy,2.6*d),o.z))return
    const vur=kirp(1-(s.sure-o.vurT)/.35),X1=px,Y1=py-10*B
    // Deliğin içine ve üst şeride sayı girmez; aynı anda en önemli iki üç tanesi yazar.
    if(hypot(X1-hx,Y1-hy)<hr*1.25+14*B||Y1<100*B||X1<4||X1>W-4||Y1>H-20*B)return
    etk.push({t:boyYaz(oyun.esikOran(o)*d/a),x:X1,y:Y1,b:(16+9*vur)*B,renk:kor?KOR:AK,al:i.al*(kor||deg?1:.75),on:nisan*3+vur*4+(deg?2:0)+(kor?1:0)-i.l/d})
  }
  // Gerilim: çekilen büyük gövde ile delik arasında üç tel. Gerildikçe düzleşir ve beyazlar.
  function bagCiz(o,x,z,d,g,renk,y1){
    const dx=x-o.x,dz=z-o.z,l=hypot(dx,dz)||1,r0=.3*min(o.boy,1.8*d)/l,r1=1-.52*d/l
    if(r1<=r0+.02)return
    for(let k=-1;k<=1;k++){
      let ilk=true
      c.beginPath()
      for(let i=0;i<=12;i++){
        const u=kaydir(r0,r1,i/12),w=(k*.2*d*(1-.75*g)+.07*d*(1-.7*g)*sin(u*13-saat*(18+22*g)+k*2))*sin(PI*i/12)
        if(!P(o.x+dx*u-dz/l*w,kaydir(o.y+min(o.boy,1.8*d)*.2,y1+.25*d,u),o.z+dz*u+dx/l*w)){ilk=true;continue}
        if(ilk)c.moveTo(px,py);else c.lineTo(px,py)
        ilk=false
      }
      if(!k)golge(6*K,.22)
      isikli(k?renk:g>.95?AK:renk,(k?1.2:2.2+1.6*g)*K,(k?.55:.9)*(.45+.55*g),k?.5:1.2)
    }
  }
  // İki elle koparma: altın yarısı senin, mavi yarısı yankının
  function ikiCiz(){
    const E=s.esVar&&!s.sarma&&!s.bitti
    for(const i of isaret){
      const o=i.o
      if(!o||i.tip!==1||!(o.iki>0)||s.t-o.gerT>.3||!E)continue
      bagCiz(o,s.esX,s.esZ,s.esCap,1,BUZ,s.esY-.4*s.esCap)
      const r=.62*min(o.boy,2.6*s.cap),q=PI*kirp(o.iki)
      yay(o.x,o.y+.02*s.cap,o.z,r,-PI/2,-PI/2+q,24);golge(6*K,.3);isikli(ALTIN,4*K,.95)
      yay(o.x,o.y+.02*s.cap,o.z,r,-PI/2-q,-PI/2,24);golge(6*K,.3);isikli(BUZ,4*K,.95)
    }
    const o=oyun.kur.ay
    if(s.olcek!==6||s.bitti||s.sarma||o.bas!==Infinity||s.buyume)return
    if(!P(o.x,o.y,o.z))return
    const X=px,Y=py,R=ekranBoy(o.x,o.y,o.z,o.boy)*1.13,g=kirp(o.ger),el=s.ayEl||0,al=.35+.65*kirp(g*4)
    if(R<4)return
    // Çember: altta altın yay tek elin gücü, çentikten sonrası ancak iki elle dolar.
    const a0=PI*.5,cent=A.ayTek
    c.beginPath();c.arc(X,Y,R,0,TAU);golge(5*K,.25*al);isikli(SOGUK,1.2*K,.35*al,0)
    if(g>.005){
      const t=min(g,cent)/1*PI
      c.beginPath();c.arc(X,Y,R,a0-t,a0+t);golge(8*K,.3);isikli(ALTIN,4.5*K,.95)
      if(g>cent){
        const u=PI*g
        c.beginPath();c.arc(X,Y,R,a0+PI*cent,a0+u);isikli(BUZ,6*K,1,1.4)
        c.beginPath();c.arc(X,Y,R,a0-u,a0-PI*cent);isikli(BUZ,6*K,1,1.4)
      }
    }
    // Çentikte iki delik simgesi: sen ve geçmişin
    if(el<2&&g>cent*.55){
      const v=.6+.4*sin(saat*6)
      for(const q of [-1,1]){
        const a=a0+q*PI*cent,x=X+cos(a)*(R+20*B),y=Y+sin(a)*(R+20*B)
        c.globalCompositeOperation='source-over';c.globalAlpha=.9;c.fillStyle='#05060c'
        c.beginPath();c.arc(x,y,9*B,0,TAU);c.fill();c.globalCompositeOperation='lighter'
        c.beginPath();c.arc(x-3*B,y,8*B,0,TAU);isikli(ALTIN,2.4*K,1)
        c.beginPath();c.arc(x+6*B,y-2*B,6.5*B,0,TAU);isikli(BUZ,2.4*K,v)
      }
    }
    // Çekenler Ay'a bağlanır, iki el varsa titrer.
    const bag=(x,y,z,d,renk)=>{
      if(!P(x,y,z))return
      const ax=px,ay=py,dx=X-ax,dy=Y-ay,l=hypot(dx,dy)||1,rr=ekranBoy(x,y,z,d)
      for(let k=-1;k<=1;k++){
        c.beginPath()
        for(let i=0;i<=16;i++){
          const u=kaydir(rr*1.05/l,1-R*.8/l,i/16),w=(k*.3*rr+(el>1?.12:.05)*rr*sin(u*15-saat*30+k))*sin(PI*i/16)
          const x1=ax+dx*u-dy/l*w,y1=ay+dy*u+dx/l*w
          if(i)c.lineTo(x1,y1);else c.moveTo(x1,y1)
        }
        if(!k)golge(7*K,.3)
        isikli(renk,(k?1.4:3+2*g)*K,k?.6:.95,1.3)
      }
    }
    if(s.cekim>.35&&el>0&&hypot(o.x-s.x,o.z-s.z)-o.boy*.5<.5*s.cap+s.d0*A.ayKol)bag(s.x,s.y,s.z,s.cap,ALTIN)
    if(E&&s.esCek>.35&&hypot(o.x-s.esX,o.z-s.esZ)-o.boy*.5<.5*s.esCap+s.d0*A.ayKol)bag(s.esX,s.esY,s.esZ,s.esCap,BUZ)
  }
  // Tohumlu çatlak: her gövdede hep aynı yerden yarılır.
  function yarikCiz(X,Y,b,tohum,renk,al,boy){
    c.beginPath()
    for(let k=0;k<5;k++){
      let a=tohum*1.7+k*TAU/5+.5*sin(tohum*3.1+k*7),x=X,y=Y
      c.moveTo(x,y)
      for(let j=1;j<=4;j++){
        a+=.75*sin(tohum*5.3+k*11+j*17)
        x+=cos(a)*b*.27*boy;y+=sin(a)*b*.25*boy
        c.lineTo(x,y)
      }
    }
    golge(4*K,.3*al);isikli(renk,1.7*K,al,1.3)
  }

  // ---- Yankı ----
  function yankiCiz(){
    if(!s.esVar||s.sarma||s.bitti)return
    const E=s.esCap,ey=s.esY-.2*E,buyuk=E>s.cap,uz=hypot(s.x-s.esX,s.z-s.esZ),top=.5*(E+s.cap)
    const kovala=s.esKovala>0
    // Önündeki yol
    if(!kovala&&s.esIz){
      const kay=(s.esI%8)/8
      for(let j=1;j<=19;j++){
        const p=s.esIz[(floor(s.esI/8)+j)*8]
        if(!p)break
        const u=(j-kay)/19
        if(hypot(p[0]-s.esX,p[1]-s.esZ)<E*.9||!P(p[0],p[2]-.46*Math.sqrt(p[3]),p[1]))continue
        if(px<0||py<0||px>W||py>H)continue
        const r=(3.9-2*u)*B
        c.globalAlpha=.95*(1-u)*min(1,j-kay);c.fillStyle=BUZ;c.beginPath();c.arc(px,py,r,0,TAU);c.fill()
        if(j%3===0)isik(IS.mavi,px,py,r*4.5,.45*(1-u))
      }
      // Sıradaki avları: önce davranırsan aç kalır
      let n=0
      for(let i=s.esO;i<s.esOlay.length&&n<8;i++){
        const e=s.esOlay[i],kal=e.t-s.t
        if(kal>2.5)break
        if(e.tip!==0||e.o.bas!==Infinity||e.o.boy<E*A.kirinti)continue
        n++
        if(!P(e.o.x,e.o.y+e.o.boy*1.05,e.o.z))continue
        const b=8*B*(1+.35*kirp(1-kal/.8)),y=py-6*B-2*B*sin(saat*7+i),al=.95*yumusak(2.5,1.9,kal)
        c.beginPath();c.moveTo(px-b,y-b*.8);c.lineTo(px,y);c.lineTo(px+b,y-b*.8)
        golge(4*K,.35*al);isikli(BUZ,2.6*K,al)
      }
    }
    boyVar=1
    if(kenarda(s.esX,s.esY,s.esZ,E,buyuk?KIZIL:ALTIN,buyuk?IS.kizil:IS.altin,buyuk?.7+.3*sin(saat*12):.85)){if(!kovala)return}
    else if(P(s.esX,s.esY,s.esZ)){const X=px,Y=py;icYaz(E,X,Y,ekranBoy(s.esX,s.esY,s.esZ,E),buyuk?'#ff9d8c':ALTIN,.95)}
    const erken=s.esYas<A.yankiKoruma
    if(erken){
      // Doğarken dokunulmaz: dolan ince yay
      yay(s.esX,ey,s.esZ,1.3*E,-PI/2,-PI/2+TAU*s.esYas/A.yankiKoruma,30);isikli(BUZ,1.8*K,.8)
      return
    }
    if(buyuk){
      const teh=max(.22,s.yakin)
      bukuk=false
      for(let j=0;j<2;j++){
        c.beginPath()
        const R=E*(1.3+.2*j)+top*.07*sin(saat*(6+8*teh)),n=72
        let acik=false
        for(let i=0;i<=n;i++){
          const a=TAU*i/n,r=R*(1+.045*teh*sin(a*5+saat*21+j*2)+.03*teh*sin(a*8-saat*29))
          if(!P(s.esX+cos(a)*r,ey,s.esZ+sin(a)*r)){acik=false;continue}
          if(acik)c.lineTo(px,py);else{c.moveTo(px,py);acik=true}
        }
        if(!j)golge(5*K,.25*teh)
        isikli(KIZIL,(1.5+1.8*teh)*K*(1-.35*j),(.45+.5*teh)*(1-.4*j),1.3)
      }
      // Sana dönük kızıl dişler: ne kadar yakınsa o kadar uzun
      if(s.yakin>.08){
        const y=atan2(s.z-s.esZ,s.x-s.esX)
        c.beginPath()
        for(let i=-3;i<=3;i++){
          const a=y+i*.17,r0=E*1.6,r1=r0+min(max(0,uz-.5*s.cap-r0),E*(.25+.9*s.yakin))*(1-abs(i)*.2)*(.8+.2*sin(saat*19+i))
          if(!P(s.esX+cos(a)*r0,ey,s.esZ+sin(a)*r0))continue
          c.moveTo(px,py);if(P(s.esX+cos(a)*r1,ey,s.esZ+sin(a)*r1))c.lineTo(px,py)
        }
        isikli(KIZIL,1.9*K,.85*s.yakin,1.2)
      }
      bukuk=true
    }else if(P(s.esX,s.esY,s.esZ)){
      // Yutulabilir: altın parıltı ve içeri çağıran halka
      const r=ekranBoy(s.esX,s.esY,s.esZ,E),X=px,Y=py,al=.4+.6*s.yakin
      isik(IS.altin,X,Y,r*4.6,.22*al*(1+.25*sin(saat*6)))
      const f=(saat*1.1)%1
      yay(s.esX,ey,s.esZ,E*(2.2-.95*f),0,TAU,34);isikli(ALTIN,1.6*K,.8*al*sin(PI*f))
      yay(s.esX,ey,s.esZ,E*1.25,0,TAU,34);golge(3*K,.15*al);isikli(ALTIN,1.4*K,.65*al)
    }
    if(kovala){
      // Yetişti: aradaki ip seni gösterir
      const renk=buyuk?KIZIL:ALTIN,al=kirp(s.esKovala*3)*(.55+.4*s.yakin)
      const dx=s.x-s.esX,dz=s.z-s.esZ,l=uz||1,a0=E*1.25/l,a1=1-.9*s.cap/l
      if(a1>a0+.03){
        c.beginPath()
        let ilk=true
        for(let i=0;i<=14;i++){
          const u=kaydir(a0,a1,i/14),w=.08*E*sin(u*12-saat*14)*sin(PI*i/14)
          if(!P(s.esX+dx*u-dz/l*w,kaydir(ey,yer,u),s.esZ+dz*u+dx/l*w)){ilk=true;continue}
          if(ilk)c.moveTo(px,py);else c.lineTo(px,py)
          ilk=false
        }
        c.setLineDash([12*K,8*K]);c.lineDashOffset=-saat*170*K*(buyuk?1:-1)
        golge(5*K,.25*al);isikli(renk,2.1*K,al)
        c.setLineDash([])
      }
      if(buyuk){yay(s.x,yer,s.z,s.cap*(1.3+.08*sin(saat*15)),0,TAU,30,true);isikli(KIZIL,1.5*K,.7*al)}
    }
  }

  // ---- Rakip: büyükse kızıl halka ve atılma çizgisi, küçükse altın çağrı ----
  function rakipCiz(){
    const r=s.rakip
    if(!r||s.sarma||s.bitti||s.esVar||r.yas<.2)return
    const buyuk=r.cap>s.cap*1.03,ey=r.y-.2*r.cap,renk=buyuk?KIZIL:ALTIN
    boyVar=1
    if(kenarda(r.x,r.y,r.z,r.cap,renk,buyuk?IS.kizil:IS.altin,.75+.25*sin(saat*10)))return
    if(P(r.x,r.y,r.z)){
      const X=px,Y=py,R=ekranBoy(r.x,r.y,r.z,r.cap),H0=RAKIP[r.tip],al=yumusak(.2,.5,r.yas)
      icYaz(r.cap,X,Y,R,buyuk?'#ff9d8c':ALTIN,.95)
      // Adı ve huyu üstünde yazar: koca bir başlık onu örtmesin.
      etiket(H0.ad,X,Y+R*1.75+18*B,19*B,renk,al)
      if(r.yas<4)yazdir(H0.ne,X,Y+R*1.75+46*B,19*B,AK,al*yumusak(4,3.3,r.yas))
    }
    const nab=buyuk?.6+.3*sin(saat*9):.55+.3*sin(saat*5)
    yay(r.x,ey,r.z,r.cap*1.28,0,TAU,44);golge(5*K,.25);isikli(renk,(buyuk?2.4:1.7)*K,nab,1.2)
    if(!buyuk){const f=(saat*1.1)%1;yay(r.x,ey,r.z,r.cap*(2.2-.95*f),0,TAU,34);isikli(ALTIN,1.6*K,.7*sin(PI*f))}
    // Avcı kurulurken yönünü yere çizer: çizginin dışına çıkan kurtulur.
    if(r.tip==='avci'&&(r.faz===1||r.faz===2)&&buyuk){
      const k=r.faz===1?kirp(r.fazT/.78):1,uz=hypot(s.x-r.x,s.z-r.z)||1
      const u=r.ax??(s.x-r.x)/uz,v=r.az??(s.z-r.z)/uz
      const yol=A.hiz*s.d0*Math.pow(r.cap/s.d0,A.hizUs)*A.rakip.atilHiz*.5,kilit=r.faz===2||r.fazT>.5
      const w=.5*r.cap
      c.beginPath()
      let acik=false
      for(const [a,b] of [[.6*r.cap,-w],[.6*r.cap+yol*k,-w],[.6*r.cap+yol*k+.6*w,0],[.6*r.cap+yol*k,w],[.6*r.cap,w]]){
        if(!P(r.x+u*a-v*b,ey,r.z+v*a+u*b)){acik=false;continue}
        if(acik)c.lineTo(px,py);else{c.moveTo(px,py);acik=true}
      }
      c.closePath();c.globalAlpha=(kilit?.34:.16)*(.8+.2*sin(saat*40));c.fillStyle=KIZIL;c.fill()
      golge(4*K,.3);isikli(kilit?AK:KIZIL,(kilit?3:1.8)*K,.9,1.2)
    }
  }

  // ---- Sıradaki büyük av: uzaktaysa kenarda adı ve yönü, yakındaysa tacı ----
  let hedefAl=0,hedefO=null,baslikYazi=null
  function hedefCiz(dt){
    const o=s.hedef,tanit=s.olcek===5&&s.buyumeYas>.35&&s.buyumeYas<3
    const acik=o&&!s.sarma&&!s.bitti&&!s.buyume&&(tanit||s.olcekSure>2.2&&!s.secim&&!s.ders&&!(baslikYazi??=document.getElementById('an')).classList.contains('acik'))
    if(o!==hedefO){hedefAl=0;hedefO=o}
    hedefAl+=((acik?1:0)-hedefAl)*min(1,dt*(acik?2.5:10))
    if(!o||hedefAl<.02)return
    const y=o.y+(o===oyun.kur.ay?0:o.boy*(o.kat?.1:.32)),olur=oyun.esikOran(o)<=oyun.agizCap()
    const renk=olur?ALTIN:SOGUK,gor=P(o.x,y,o.z),pay=34*B
    if(!gor||px<-pay||py<-pay||px>W+pay||py>H+pay){
      const cd=cos(s.kamera.don),sd=sin(s.kamera.don),ex=o.x-s.x,ez=o.z-s.z
      let u=gor?px-hx:ex*cd-ez*sd,v=gor?py-hy:(ez*cd+ex*sd)*.6
      const l=hypot(u,v)||1;u/=l;v/=l
      const alt=H-pay*1.6,t=min(u>0?(W-pay*1.4-hx)/u:u<0?(pay*1.4-hx)/u:1e9,v>0?(alt-hy)/v:v<0?(pay*2.4-hy)/v:1e9)
      const X=hx+u*t,Y=kose(X,hy+v*t),g=10*B*(1+.12*sin(saat*4)),al=hedefAl*(olur?1:.72)
      isik(olur?IS.altin:IS.ak,X,Y,g*3,.35*al)
      c.beginPath();c.moveTo(X+u*g*1.5,Y+v*g*1.5);c.lineTo(X-u*g*.5-v*g*.9,Y-v*g*.5+u*g*.9);c.lineTo(X-u*g*.1,Y-v*g*.1);c.lineTo(X-u*g*.5+v*g*.9,Y-v*g*.5-u*g*.9);c.closePath()
      golge(5*K,.45*al);c.fillStyle=renk;c.globalAlpha=al;c.fill()
      const b=16*B,ad=(YERLER[o.ad]||'')+(olur?'':' '+boyYaz(oyun.esikOran(o)*s.cap/oyun.agizCap()));c.font='900 '+b+'px '+YAZI
      const en=c.measureText(ad).width*.5
      etiket(ad,X-u*(en+26*B),Y-v*30*B+(abs(v)<.35?28*B:0),b,olur?ALTIN:AK,min(1,al*1.25))
      return
    }
    // Kadrajda: üstünde inip kalkan üçgen, yutulabilir olunca altına döner
    if(tanit){
      const n=yumusak(.35,.7,s.buyumeYas)*yumusak(3,2.3,s.buyumeYas),r=max(46*B,ekranBoy(o.x,y,o.z,o.boy)*.52)*(1.5-.5*n)
      // Halka köprünün kendisini sarar, adı üstünde kalır.
      if(P(o.x,o.y+70,o.z)){c.beginPath();c.ellipse(px,py,r,r*.5,0,0,TAU);golge(7*K,.35*n);isikli(ALTIN,3.4*K,n,1.4)}
      P(o.x,y,o.z)
    }
    const X=px,Y=py-(14+4*sin(saat*4.5))*B,g=9*B,al=hedefAl*(olur?1:.75)
    c.beginPath();c.moveTo(X,Y);c.lineTo(X-g,Y-g*1.25);c.lineTo(X,Y-g*.85);c.lineTo(X+g,Y-g*1.25);c.closePath()
    golge(5*K,.45*al);c.fillStyle=renk;c.globalAlpha=al;c.fill()
    if(olur)isik(IS.altin,X,Y-g*.6,g*3.4,.5*al)
    const ad=YERLER[o.ad]||''
    if(ad&&s.olcek<6)etiket(ad+(olur?'':' '+boyYaz(oyun.esikOran(o)*s.cap/oyun.agizCap())),X,Y-g*1.25-17*B,16*B,renk,al)
    if(!olur)boyVar=1
  }

  // ---- Zaman ----
  function sarmaCiz(dt){
    if(s.sarma){
      const u=s.sarma.u,al=min(1,yumusak(0,.12,u)*yumusak(1,.88,u)+.0001),hiz=6*u*(1-u)
      sarmaG-=dt*(1.2+4.2*hiz)
      const R=min(W,H)*.43,en=hypot(W,H)*.56
      // Kadran: altmış çizgi, on ikisi uzun, hepsi geriye döner
      for(let j=0;j<2;j++){
        c.beginPath()
        for(let i=0;i<60;i++){
          if((i%5===0)!==(j===1))continue
          const a=i/60*TAU+sarmaG*.22,r1=R*(j?.9:.96)
          c.moveTo(hx+cos(a)*R,hy+sin(a)*R);c.lineTo(hx+cos(a)*r1,hy+sin(a)*r1)
        }
        golge((j?5:3)*K,.35*al);isikli(j?AK:BUZ,(j?2.6:1.3)*K,(j?.95:.75)*al,j)
      }
      c.beginPath()
      for(const [w,b0,b1] of [[1,.34,.86],[.13,.34,.62]]){
        const a=-PI/2+sarmaG*w*1.6
        c.moveTo(hx+cos(a)*R*b0,hy+sin(a)*R*b0);c.lineTo(hx+cos(a)*R*b1,hy+sin(a)*R*b1)
      }
      golge(6*K,.35*al);isikli(BUZ,3*K,.95*al)
      // Kadraj boyu geriye akan yaylar
      for(let g=0;g<3;g++){
        c.beginPath()
        for(let i=g;i<21;i+=3){
          const r=R*.62+(en-R*.62)*(i+.5)/21,a=serp(i)*TAU+sarmaG*(.35+.5*serp(i+40)),b=.12+.55*hiz*(.4+.6*serp(i+80))
          c.moveTo(hx+cos(a)*r,hy+sin(a)*r);c.arc(hx,hy,r,a,a+b)
        }
        golge((3+g)*K,.2*al);isikli(g===1?AK:BUZ,(1.1+.5*g)*K,(.5+.15*g)*al,g===2?1:0)
      }
    }
    sarSon+=dt
    if(sarSon<.9){
      const u=sarSon/.5
      if(u<1){
        const e=1-(1-u)**3,r=hr+e*W*.62
        c.beginPath();c.arc(hx,hy,r,0,TAU);isikli('#d9f0ff',(5*(1-u)+.8)*K,.85*(1-u),1.4)
      }
      // Yankının doğduğu yer: içe boşalan halkalar
      if(s.esVar)for(let i=0;i<3;i++){
        const f=(sarSon-.12*i)/.55
        if(f<=0||f>=1)continue
        yay(s.esX,s.esY-.2*s.esCap,s.esZ,s.esCap*(4*(1-f)**2+1.1),0,TAU,40);isikli(BUZ,(1+2.4*f)*K,.9*sin(PI*min(1,f*1.05)))
      }
    }
  }

  // ---- Büyük vuruşlar ----
  function vurusCiz(dt){
    sarmal+=dt;dev+=dt;olumT+=dt;kazan+=dt
    // Birleşme: altın ile mavi sarılıp kapanır
    if(sarmal<1){
      const u=sarmal/.34
      if(u<1){
        const R0=hr*(2.9+2.2*sarmalPay)
        for(let k=0;k<2;k++){
          for(let w=0;w<2;w++){
            c.beginPath()
            for(let i=0;i<=22;i++){
              const f=i/22,r=(hr*.85+(R0-hr*.85)*f)*(1-u*u*.75)+hr*.2*u,a=k*PI+f*3.5+u*7.5+w*.16
              const x=hx+cos(a)*r,y=hy+sin(a)*r*.78
              if(i)c.lineTo(x,y);else c.moveTo(x,y)
            }
            isikli(k?BUZ:ALTIN,(3.6-2.2*w)*K,(1-u*u*u)*(1-.45*w),1.3)
          }
        }
      }
      const v=(sarmal-.24)/.62
      if(v>0&&v<1){
        const e=1-(1-v)**3
        isik(IS.ak,hx,hy,hr*(2+4*e),.55*(1-v)**2)
        yay(s.x,yer,s.z,s.cap*(.6+6.5*e),0,TAU,64);isikli(AK,(5*(1-v)+.8)*K,.9*(1-v),1.4)
        yay(s.x,yer,s.z,s.cap*(.6+5*e),0,TAU,64);isikli(BUZ,(3*(1-v)+.6)*K,.7*(1-v))
        yay(s.x,yer,s.z,s.cap*(.6+3.8*e),0,TAU,64);isikli(ALTIN,(3*(1-v)+.6)*K,.7*(1-v))
      }
    }
    // Büyüme: önce kadraj içeri çizgilenir, sonra dev halka
    const icer=s.buyume&&!s.buyume.atladi?kirp(s.buyume.yas/A.buyumeDur):0
    if(icer>0){
      const en=hypot(W,H)*.6
      for(let g=0;g<3;g++){
        c.beginPath()
        for(let i=g;i<54;i+=3){
          const a=i*2.39996,f=(saat*1.5+serp(i))%1,q=1-f*f,r0=hr*1.9+(en-hr*1.25)*q,r1=r0+en*(.05+.26*icer)*(.4+.6*q)
          c.moveTo(hx+cos(a)*r0,hy+sin(a)*r0);c.lineTo(hx+cos(a)*r1,hy+sin(a)*r1)
        }
        isikli(g?ALTIN:AK,(1+.8*g)*K,(.2+.5*icer)*yumusak(0,.2,icer),g===2?1:0)
      }
      c.beginPath();c.arc(hx,hy,hr*(3.1-1.2*icer),0,TAU);isikli(AK,2.5*K*icer,.8*icer)
    }
    if(devP<.5){
      devP+=dt
      const v=devP/.5,en=hypot(W,H)*.7
      isik(IS.ak,hx,hy,en*(.25+.4*v),.45*(1-v)**2)
      c.beginPath()
      for(let i=0;i<34;i++){const a=i*2.39996,r=hr*1.5+en*v*(.4+.6*serp(i)),l=en*.14*(1-v);c.moveTo(hx+cos(a)*r,hy+sin(a)*r);c.lineTo(hx+cos(a)*(r+l),hy+sin(a)*(r+l))}
      isikli(ALTIN,1.9*K,.8*(1-v),0)
    }
    if(dev<1.1){
      const en=hypot(W,H)*.75
      for(let i=0;i<3;i++){
        const v=(dev-.09*i)/.8
        if(v<=0||v>=1)continue
        const e=1-(1-v)**2.6
        yay(s.x,yer,s.z,s.cap*(.7+(i===0?15:9-2*i)*e),0,TAU,72)
        isikli(i===1?AK:ALTIN,((8-2*i)*(1-v)+.8)*K,.85*(1-v),1.4)
      }
      if(dev<.35){
        const v=dev/.35;isik(IS.ak,hx,hy,en*(.2+.5*v),.5*(1-v)**2)
        c.beginPath()
        for(let i=0;i<40;i++){const a=i*2.39996,r=hr*1.2+en*v*(.5+.5*serp(i)),l=en*.12*(1-v);c.moveTo(hx+cos(a)*r,hy+sin(a)*r);c.lineTo(hx+cos(a)*(r+l),hy+sin(a)*(r+l))}
        isikli(ALTIN,1.6*K,.7*(1-v),0)
      }
    }
    // Ölüm: geçmişin aldıysa mavi kapanış, açlıksa sönen kor
    if(olumT<.8){
      const u=olumT/.8,y=olumTip==='yanki'
      for(let i=0;i<2;i++){
        const f=kirp(u*1.25-.25*i)
        if(f<=0||f>=1)continue
        c.beginPath();c.arc(hx,hy,(y?W*.5:hr*5)*(1-f)**2+hr*.3,0,TAU)
        isikli(y?(i?BUZ:KIZIL):KOR,(1+3*f)*K,.85*sin(PI*f),1.3)
      }
    }
    if(kazan<1.6)for(let i=0;i<4;i++){
      const v=(kazan-.16*i)/1.1
      if(v<=0||v>=1)continue
      yay(s.x,yer,s.z,s.cap*(.7+11*(1-(1-v)**2.4)),0,TAU,72);isikli(i&1?AK:ALTIN,(6*(1-v)+.8)*K,.8*(1-v))
    }
  }
  function kadrajCiz(dt){
    if(kenar>0){
      // Kıl payı: iki ince çizgi köşeden kopup kenarı dolanır
      kenar-=dt/.55
      const u=1-max(0,kenar),al=1-u*u,p=5*K,top=2*(W+H)-8*p
      c.beginPath();c.rect(p,p,W-2*p,H-2*p)
      c.setLineDash([top*.2,top*.3]);c.lineDashOffset=-top*(.06+.42*(1-(1-u)**3));isikli(BUZ,2.6*K,al,1.6)
      c.lineDashOffset-=top*.25;isikli(ALTIN,2.6*K,al,1.6)
      c.setLineDash([])
    }
    const ac=s.bitti?0:yumusak(.4,1,s.aclik)
    if(ac>.01){
      const n=.5+.5*sin(saat*(3+4*ac)*1.3)
      c.globalAlpha=ac*(.12+.2*n);c.drawImage(nefes,0,0,W,H)
      // Çevresinde sönen kıvılcımlar
      sokul-=dt
      if(sokul<0){
        sokul=.16-.09*ac
        const p=parca(KIVIL,.5+.4*random(),1)
        if(p){const a=random()*TAU,r=hr*(1.9+.6*random());p.x=hx+cos(a)*r;p.y=hy+sin(a)*r*.8;p.a=cos(a)*hr*.35;p.b=-hr*(.3+.6*random());p.renk=random()<.5?KIZIL:KOR;p.m=1.8;p.n=1}
      }
    }
  }

  // ---- İlk geri sarma: davet köşede değil, gözün olduğu yerde ----
  let sarOgret=true,ogrT=0,ogrBekle=0,ogrAlt=true
  try{sarOgret=!(+localStorage.getItem('dem.gordu')>0)}catch{}
  function ogretCiz(dt){
    // İlk seferde öğretir; sonra acıkıp da saati unutana hatırlatır.
    const ders=!!s.ders,olur=s.basladi&&!s.nefes&&s.hazirSar&&!s.sarma&&!s.bitti&&!s.buyume&&s.sarRisk<1.02
    ogrBekle-=dt
    if(!ders&&!(olur&&(ogrT>0?ogrT<3.6:ogrBekle<=0&&(s.aclik>.4||sarOgret&&s.dersBitti&&s.olcek<2&&s.sarRisk<.8)))){
      if(ogrT>0)ogrBekle=9
      ogrT=0;return
    }
    if(!ogrT)ogrAlt=hy+hr*2.5*.86+66*B<H-70*B
    ogrT+=dt
    if(ders){
      const k=.46*yumusak(0,.3,ogrT)
      c.globalCompositeOperation='source-over';c.globalAlpha=k;c.fillStyle='#071018';c.beginPath();c.rect(0,0,W,H);c.arc(hx,hy,hr*3.6+30*B,0,TAU,true);c.fill('evenodd')
      c.globalCompositeOperation='lighter'
    }
    const al=yumusak(0,.35,ogrT),vur=max(0,sin(saat*4.4)),R=hr*2.5+8*B
    // Deliğin çevresinde geriye dönen saat
    for(let j=0;j<2;j++){
      c.beginPath()
      for(let i=0;i<12;i++){
        if((i%3===0)!==(j===1))continue
        const a=i*PI/6-saat*.9,r1=R+(j?15:8)*B
        c.moveTo(hx+cos(a)*R,hy+sin(a)*R*.86);c.lineTo(hx+cos(a)*r1,hy+sin(a)*r1*.86)
      }
      golge(5*K,.35*al);isikli(j?AK:BUZ,(j?3:2)*K,al)
    }
    const alt=ogrAlt,Y=alt?hy+R*.86+44*B:hy-R*.86-66*B,b=21*B*(1+.08*vur)
    c.globalCompositeOperation='source-over'
    if(telefon){
      // Saate giden kesik yol
      const q=document.getElementById('sar')?.getBoundingClientRect(),tx=q?q.left+q.width*.5:W-60,ty=q?q.top+q.height*.35:H-70
      c.beginPath();c.moveTo(hx+(tx-hx)*.3,hy+(ty-hy)*.3);c.quadraticCurveTo(hx+(tx-hx)*.75,hy+(ty-hy)*.35,tx-6*B,ty-26*B)
      c.setLineDash([7*B,7*B]);c.lineDashOffset=-saat*50;golge(6*K,.4*al);isikli(BUZ,3*K,al,.6);c.setLineDash([])
    }else{
      c.globalAlpha=al;c.fillStyle='#0b0f1d';c.strokeStyle=BUZ;c.lineWidth=3*B
      c.beginPath();c.roundRect(hx-b,Y-b+(3*vur)*B,b*2,b*2,8*B);c.fill();c.stroke()
      c.globalCompositeOperation='lighter';yazdir('R',hx,Y+(3*vur+1)*B,26*B,AK,al)
    }
    const soz=ders||sarOgret?'Geri sar, büyük kal':'Geri sar, yemek dönsün',boy=min((ders?32:23)*B,W*.07)
    c.font='900 '+boy+'px '+YAZI
    const en=c.measureText(soz).width*.5+10*B
    yazdir(soz,min(W-en,max(en,hx)),telefon?(alt?hy+R*.86+30*B:hy-R*.86-30*B):Y+(ders?50:44)*B,boy,AK,al)
    if(ders){
      const k=min(19*B,W*.043),alt2='Yediklerin yerine döner, boyun sende kalır'
      c.font='700 '+k+'px '+YAZI;const e2=c.measureText(alt2).width*.5+10*B
      yazdir(alt2,min(W-e2,max(e2,hx)),(telefon?(alt?hy+R*.86+30*B:hy-R*.86-30*B):Y+50*B)+30*B,k,SOGUK,al,700)
    }
    c.globalCompositeOperation='lighter'
  }

  // ---- Hayalet imleç: açılışta ve basılı tutmayı hiç denemeyene ----
  let imX=0,imY=0,imAl=0,tutmadi=0,tutT=0
  function imlecCiz(dt){
    const T=!s.basladi&&s.tanitim&&s.tanitim.geri===undefined?s.tanitim:null
    let ac=0,bas=false,x=0,y=0
    if(T){if(P(T.x,yer,T.z)){ac=1;x=px;y=py;bas=T.bas}}
    else if(s.basladi&&!s.bitti&&!s.sarma&&!s.nefes&&s.olcek<2){
      // Sekiz saniyedir basılı tutmayan görsün: imleç yanında basıp bırakır.
      if(s.basSure>.5)tutmadi=-1
      if(tutmadi>=0)tutmadi+=dt
      if(tutmadi>3){tutT+=dt;const f=tutT%3.2;ac=1;bas=f>.7&&f<2.3;x=hx+hr*3.4+26*B;y=hy+hr*1.1;if(tutT>9.6){tutT=0;tutmadi=1}}
    }
    imAl+=(ac-imAl)*min(1,dt*8)
    if(ac){imX=x;imY=y}
    if(imAl<.02)return
    const b=(bas?.88:1)*B*1.55,X=imX,Y=imY
    if(!T&&s.basladi)yazdir('Basılı tut',min(W-74*B,max(74*B,X+34*B)),Y+84*B,23*B,AK,imAl)
    if(bas)for(let i=0;i<2;i++){const f=(saat*1.6+i*.5)%1;c.beginPath();c.arc(X,Y,(8+34*f)*B,0,TAU);isikli(ALTIN,2.4*K,.9*(1-f)*imAl)}
    c.globalCompositeOperation='source-over';c.globalAlpha=imAl
    if(telefon){
      c.beginPath();c.arc(X,Y,19*b,0,TAU);c.fillStyle=bas?'#ffc04dcc':'#fff1d666';c.fill();c.lineWidth=3*B;c.strokeStyle='#fff1d6';c.stroke()
    }else{
      // Ok ve yanında sol tuşu yanan küçük fare
      c.beginPath();c.moveTo(X,Y)
      for(const [u,v] of [[0,30],[7,23.5],[12,34],[17,31.5],[12.4,21.5],[21.5,21.5]])c.lineTo(X+u*b,Y+v*b)
      c.closePath();c.lineJoin='round';c.fillStyle='#fff6e4';c.strokeStyle='#160e0a';c.lineWidth=3*B;c.stroke();c.fill()
      const q=B*1.6,fx=X+42*q,fy=Y+22*q
      c.beginPath();c.roundRect(fx-11*q,fy-17*q,22*q,34*q,11*q);c.fillStyle='#160e0acc';c.fill();c.strokeStyle='#fff1d6';c.lineWidth=2.4*q;c.stroke()
      c.beginPath();c.moveTo(fx-9*q,fy-3*q);c.lineTo(fx-9*q,fy-6*q);c.arcTo(fx-9*q,fy-15*q,fx-1*q,fy-15*q,8*q);c.lineTo(fx-1*q,fy-3*q);c.closePath()
      c.fillStyle=bas?'#ffc04d':'#fff1d622';c.fill()
    }
    c.globalCompositeOperation='lighter'
  }
  // Oyuncunun imleci: nereye gidiyorsun, basıyor musun
  function fareCiz(){
    // Telefonda parmağın çevresinde topuz: hangi yöne ittiğin belli olsun.
    const p=girdi?.parmak
    if(p&&s.basladi&&!s.bitti&&!s.nefes){
      const renk=s.dolum>=1?AK:ALTIN
      c.beginPath();c.arc(p.a,p.b,52,0,TAU);golge(4*K,.25);isikli(AK,1.6*K,.4,0)
      c.beginPath();c.moveTo(p.a,p.b);c.lineTo(p.x,p.y);isikli(renk,3*K,.55,0)
      c.beginPath();c.arc(p.x,p.y,17,0,TAU);golge(5*K,.3);isikli(renk,3*K,.85,.5)
    }
    const f=girdi?.fare
    if(telefon||!f||!s.basladi||s.bitti||s.nefes)return
    const b=s.basili?1-.35*kirp(s.dolum*3):1
    c.beginPath();c.arc(f.x,f.y,12*B*b,0,TAU);golge(5*K,.4);isikli(s.basili?ALTIN:AK,2.2*K,.9,.6)
    if(s.basili){c.beginPath();c.arc(f.x,f.y,3.2*B,0,TAU);c.globalAlpha=1;c.fillStyle=ALTIN;c.fill()}
  }
  // Tekir kurulurken patinin ineceği yer: dolan halka. İçindeysen kaç.
  function patiCiz(){
    if(s.olcek||s.bitti||s.patiVur||!(s.patiT>=0)||s.sarma||oyun.kur.masa.bas!==Infinity)return
    const u=(s.t-s.patiT)/(s.patiKur+PATI.vur)
    if(!(u>=0&&u<1))return
    const q=patiYeri(s,oyun.kur),R=PATI.isabet+.5*s.cap,ic=hypot(s.x-q.x,s.z-q.z)<R,renk=ic?KIZIL:AK
    yay(q.x,yer,q.z,R,0,TAU,48)
    c.globalCompositeOperation='source-over';c.globalAlpha=(.1+.22*u)*(ic?1:.6);c.fillStyle=renk;c.fill();c.globalCompositeOperation='lighter'
    golge(6*K,.35);isikli(renk,2.6*K,.95)
    yay(q.x,yer,q.z,R*(1-u),0,TAU,40);isikli(renk,1.8*K,.8)
    if(ic)yazdir('Çekil!',min(W-70*B,max(70*B,hx)),hy-hr*2.3-16*B,(30+4*sin(saat*18))*B,KIZIL,yumusak(0,.12,u))
  }
  // ---- Son nefes: kapanan halka, geriye dönen saat ----
  function nefesCiz(){
    const n=s.nefes
    if(!n)return
    const u=kirp(n.t/A.nefesSure),R=hr+min(W,H)*.36*(1-u)**1.3+12*B,al=yumusak(0,.2,n.t)
    c.globalCompositeOperation='source-over';c.globalAlpha=.42*al;c.fillStyle='#071018';c.beginPath();c.rect(0,0,W,H);c.arc(hx,hy,R,0,TAU,true);c.fill('evenodd')
    c.globalCompositeOperation='lighter'
    c.beginPath();c.arc(hx,hy,R,0,TAU);golge(7*K,.35*al);isikli(BUZ,3.4*K,al,1.4)
    c.beginPath()
    for(let i=0;i<12;i++){const a=i*PI/6-saat*2.2,r1=R+(i%3?9:17)*B;c.moveTo(hx+cos(a)*R,hy+sin(a)*R);c.lineTo(hx+cos(a)*r1,hy+sin(a)*r1)}
    golge(5*K,.35*al);isikli(AK,2.4*K,al)
  }

  // ---- Güç yıldızları ----
  function gucCiz(){
    if(!s.secim||s.sarma||s.bitti||s.secimT<0)return
    let yakin=null,en=1e9
    for(const g of s.secim){if(g.x===undefined)return;const l=hypot(g.x-s.x,g.z-s.z);if(l<en){en=l;yakin=g}}
    // İlk seçimlerde nasıl alındığı yazar: yıldızlar yukarıda, söz deliğin altında.
    if(s.gucler.length<2&&P(s.secimX,yer,s.secimZ+s.d0*1.9))yazdir('Birinin üstüne git',min(W-120*B,max(120*B,px)),min(H-150*B,max(70*B,py)),22*B,AK,yumusak(.3,.7,s.secimT))
    const gir=yumusak(.05,.55,s.secimT),kalan=kirp(1-s.secimT/A.gucSure),son=kalan<.25?.65+.35*sin(saat*14):1
    for(const g of s.secim){
      if(!P(g.x,yer,g.z))continue
      const tx=px,ty=py
      const secili=g===yakin,yk=secili?kirp(1.6-en/(3.4*s.d0)):0
      if(!P(g.x,g.y+s.d0*(.5+.12*sin(saat*2.1+g.i*2)),g.z))continue
      const X=px,Y=py,r=(22+7*yk)*B*gir,al=gir*son
      // Yere düşen ışık ve sap: nerede durduğu belli olsun
      yay(g.x,yer,g.z,.42*s.d0+.5*s.cap*.5,0,TAU,28);golge(3*K,.15*al);isikli(ALTIN,1.1*K,(.35+.4*yk)*al)
      c.beginPath();c.moveTo(tx,ty);c.lineTo(X,Y+r*1.3);isikli(ALTIN,1*K,.35*al,0)
      isik(IS.altin,X,Y,r*(3+.4*sin(saat*4+g.i)),(.5+.3*yk)*al)
      c.globalCompositeOperation='source-over'
      c.globalAlpha=.62*al;c.fillStyle='#120b08';c.beginPath();c.arc(X,Y,r*1.28,0,TAU);c.fill()
      c.globalCompositeOperation='lighter'
      c.beginPath();c.arc(X,Y,r*1.28,-PI/2,-PI/2+TAU*kalan);isikli(ALTIN,1.8*K,.95*al)
      c.save();c.translate(X,Y);c.scale(r*.8,r*.8);c.beginPath();(simge[g.ad]||simge.sabirli)(c);c.restore()
      c.lineJoin='round';isikli(AK,1.9*B,al,.8)
      const G=GUCLER[g.ad],yy=Y+r*1.28+17*B
      if(!telefon||secili)yazdir(G.ad,X,yy+3*B,(20+4*yk)*B,ALTIN,al*(.8+.2*yk))
      if(yk>.05)yazdir(G.ne,X,yy+25*B,17*B,AK,al*kirp(yk*2),700)
    }
  }

  // ---- Parçalar ----
  function parcaCiz(dt){
    for(const p of havuz){
      if(p.tip<0)continue
      p.yas+=dt
      const u=p.yas/p.om
      if(u>=1){p.tip=-1;continue}
      if(p.tip===IZ){
        // Nesnenin yerinden deliğe kıvrılan kuyruklu iz
        const r0=hypot(p.x,p.z),a0=atan2(p.z,p.x)
        c.beginPath()
        let acik=false,X=0,Y=0
        for(let i=0;i<=6;i++){
          const f=kirp(u*1.5-.5*(1-i/6)),e=f*f*(1.6-.6*f),r=r0*(1-e),a=a0+p.n*e*1.1
          if(!P(s.x+cos(a)*r,kaydir(p.y,s.y,e),s.z+sin(a)*r)||pb<.75){acik=false;continue}
          if(acik)c.lineTo(px,py);else{c.moveTo(px,py);acik=true}
          X=px;Y=py
        }
        isikli(p.renk,(1+2.6*p.m)*K,p.a*(1-u*u),1.2)
        if(p.a>.9)isik(IS.ak,X,Y,(5+13*p.m)*K,.9*(1-u))
      }else if(p.tip===PATLA){
        const b=kirp(ekranBoy(p.x,p.y,p.z,p.r),5*K,H*.075),e=1-(1-u)**3,r=b*(.45+1.05*e)
        c.beginPath();c.arc(px,py,r,0,TAU);isikli(p.renk,(2.6*(1-u)+.5)*K,.85*(1-u),1)
        c.beginPath()
        for(let i=0;i<p.n;i++){const a=p.a+i*TAU/p.n,r0=r*(1.1+.25*((i*.618)%1)),r1=r0+b*.55*(1-u);c.moveTo(px+cos(a)*r0,py+sin(a)*r0);c.lineTo(px+cos(a)*r1,py+sin(a)*r1)}
        isikli(p.renk,1.5*K,.9*(1-u),0)
        if(u<.5)isik(IS.altin,px,py,b*2.1,.6*(1-2*u))
      }else if(p.tip===PUAN){
        if(!P(p.x,p.y,p.z))continue
        const e=yumusak(.3,1,u),x=kaydir(px,hx,e*.85);let y=kaydir(py-14*B*yumusak(0,.25,u),hy,e*.85)
        if(zinAl>.2&&abs(x-zinX)<70*B&&abs(y-zinY)<34*B)y=zinY+40*B
        yazdir(p.yazi,x,y,(18*p.m)*B*(1+.5*(1-yumusak(0,.16,u)))*(1-.45*e),p.renk,yumusak(0,.06,u)*(1-yumusak(.72,1,u)))
      }else if(p.tip===KIVIL){
        const k=exp(-dt*(p.n?1:2.6)),x=p.x,y=p.y
        p.x+=p.a*dt;p.y+=p.b*dt;p.a*=k;p.b=p.b*k+(p.n?0:H*.22*dt)
        const l=.045
        c.beginPath();c.moveTo(x-p.a*l,y-p.b*l);c.lineTo(p.x,p.y)
        isikli(p.renk,p.m*K*(1-.6*u),(1-u)*(p.n?.6+.4*sin(saat*30+p.om*90):1),.8)
      }else if(p.tip===HALKA){
        const e=1-(1-u)**3
        yay(p.x,p.y,p.z,kaydir(p.a,p.b,e),0,TAU,40);isikli(p.renk,(p.m*2*(1-u)+.5)*K,.85*(1-u),1.2)
      }else if(p.tip===PUF){
        yay(p.x,p.y,p.z,p.r*(.4+1.2*u),0,TAU,20);isikli(BUZ,1.4*K,.7*(1-u),1)
      }else if(p.tip===YARIK){
        const b=min(ekranBoy(p.x,p.y,p.z,min(p.r,2.6*s.cap)),H*.11)
        yarikCiz(px,py,b*(.7+.5*yumusak(0,.3,u)),p.n,p.renk,1-u,1)
        if(u<.35)isik(IS.ak,px,py,b*1.7,.75*(1-u/.35))
      }
    }
  }
  function zincirCiz(dt){
    const canli=s.zincir>1&&!s.bitti&&!s.sarma&&s.basladi&&!(s.secim&&s.secimT>0)
    zinAl+=((canli?1:0)-zinAl)*min(1,dt*(canli?22:7))
    zinSeker*=exp(-dt*11)
    if(zinAl<.02||zinN<2)return
    const b=(telefon?26+min(14,zinN*.4):31+min(27,zinN*.9))*B*(1+.42*zinSeker)
    c.font='800 '+b.toFixed(1)+'px '+YAZI
    const x=min(W-c.measureText('×'+zinN).width-14*B,hx+hr*1.9+10*B),y=zinYer(x),renk=ramp(zinN)
    zinX=x+b*.8;zinY=y
    c.textAlign='left'
    c.save();c.translate(x,y);c.rotate(-.07*zinSeker)
    yazdir('×'+zinN,0,0,b,renk,zinAl,800)
    c.restore()
    // Zincirin ömrü: altındaki çizgi kısalır
    const kal=kirp(1-(s.sure-s.zincirS)/(A.zincirSure*(s.guc.zincirci?1.6:1)))
    if(canli&&kal>0){
      const g=(26+min(26,zinN))*B
      c.beginPath();c.moveTo(x+2,y+b*.62);c.lineTo(x+2+g*kal,y+b*.62)
      golge(4.5*K,.3*zinAl);isikli(kal<.3?KIZIL:renk,2.4*K,.95*zinAl,.7)
    }
    c.textAlign='center'
  }

  const etk=[]
  let boyVar=0,boyAl=0,boyHiz=0,onCap=0
  function ciz(dt,w,h){
    const o=min(devicePixelRatio||1,telefon?1.5:1)
    if(w!==W||h!==H||o!==oran){
      W=w;H=h;oran=o;tuval.width=max(1,Math.round(W*o));tuval.height=max(1,Math.round(H*o))
      K=max(1.15,min(W,H)/640);B=max(.92,min(1.7,min(W,H)/820))
    }
    dt=min(.05,dt);saat+=dt;akis+=dt*(.7+.6*s.cekim);puanT-=dt
    yutKare=kirKare=esKare=0
    if(!s.basili)dolumTam=0
    c.setTransform(oran,0,0,oran,0,0)
    c.globalCompositeOperation='source-over';c.globalAlpha=1
    c.clearRect(0,0,W,H)
    if(!s.kamera||!(s.hr>0))return
    hx=s.hx*W;hy=s.hy*H;hr=s.hr*H;yer=s.y-(.46+.427*s.su)*s.cap+.01*s.cap
    bukHazirla()
    c.globalCompositeOperation='lighter'
    c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle'
    etk.length=0
    kadrajCiz(dt)
    patiCiz()
    isaretCiz(dt)
    if(!s.bitti&&!s.sarma)cekimCiz(dt)
    hedefCiz(dt)
    ikiCiz()
    rakipCiz()
    yankiCiz()
    izCiz(dt)
    gucCiz()
    ogretCiz(dt)
    parcaCiz(dt)
    nefesCiz()
    imlecCiz(dt)
    sarmaCiz(dt)
    vurusCiz(dt)
    zincirCiz(dt)
    etk.sort((a,b)=>b.on-a.on)
    let yazilan=0
    for(let i=0;i<etk.length&&yazilan<(telefon?2:3);i++){
      const e=etk[i];let bos=true
      for(let j=0;j<i;j++)if(etk[j].cizildi&&abs(etk[j].x-e.x)<84*B&&abs(etk[j].y-e.y)<30*B)bos=false
      if(bos&&!s.secim&&!s.ders){e.cizildi=true;yazilan++;etiket(e.t,e.x,e.y,e.b,e.renk,e.al)}
    }
    // Boyun hep içinde yazar: gözün zaten orada.
    boyAl+=((s.basladi&&!s.bitti&&!s.sarma&&!s.buyume&&!s.nefes?1:0)-boyAl)*min(1,dt*8)
    // Büyüyor musun, eriyor musun: sayının altındaki ok söyler. Basılı tutmanın bedeli de burada görünür.
    boyHiz+=((onCap>0&&dt>0?(s.cap/onCap-1)/dt:0)-boyHiz)*min(1,dt*5);onCap=s.cap
    icYaz(s.cap,hx,hy,hr,AK,boyAl)
    const ok=kirp((abs(boyHiz)-.012)*28)*boyAl
    if(ok>.05&&hr>26*B&&!s.buyume){
      const yk=boyHiz>0?-1:1,q=min(9*B,hr*.12),Y=hy+hr*.2+yk*2.4*B*sin(saat*9)
      c.globalCompositeOperation='source-over';c.globalAlpha=ok;c.fillStyle=boyHiz>0?ALTIN:KIZIL
      c.beginPath();c.moveTo(hx-q,Y-yk*q*.5);c.lineTo(hx+q,Y-yk*q*.5);c.lineTo(hx,Y+yk*q*.6);c.closePath();c.fill()
      c.globalCompositeOperation='lighter'
    }
    fareCiz()
    c.globalAlpha=1
  }
  return {olay,yeniTur,ciz}
}
