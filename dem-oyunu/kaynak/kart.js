// Turun imzası: cep saatinin kadranına sarılmış iz. Açı zamandır (bir tur bir dakika),
// merkezden uzaklık boydur. Altın sensin, mavi geçmişin; değdikleri yer birleşme.
import {OLCEK} from './ayar.js'
import {tohumlu} from './bicim.js'
const {PI,sin,cos,log,min,max,abs,tanh,hypot}=Math
export const YAZI='Superclarendon,Rockwell,"Roboto Slab","Noto Serif",Georgia,serif'
const tr=(n,k=0)=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:k}).format(n)
export function boyUzun(d){
  if(d<1)return tr(d*100)+' santim'
  if(d<1000)return tr(d,d<10?1:0)+' metre'
  return tr(d/1000,d<1e5?1:0)+' kilometre'
}
export function kartMetni(s){
  if(s.bitti?.sonuc==='kazandi')return ["Ay'ı yuttum, geri sardım.",'Çayım hala sıcak.']
  const boy=boyUzun(s.enBuyuk)
  const yedim=['Bir çay masasında kaldım.','Çay masasını yedim.','Çay bahçesini yedim.','Bir sokak yedim.','Kıyıyı yedim.',"Haliç'i yedim.","İstanbul'u yedim."]
  const a=s.birlesme?'Kendimi '+s.birlesme+' kez yuttum.':s.bitti?.neden==='yanki'?'Geçmişim beni yuttu.':yedim[s.olcek]||yedim[0]
  return [a,boy+' oldum.']
}
// Her ölçek eşit bir kuşak: masadan Ay'a aynı kadranda.
const kat=d=>{
  let k=OLCEK.length-1;while(k>0&&d<OLCEK[k].d0)k--
  const o=OLCEK[k]
  return d<o.d0?.45*max(-1,log(max(d,1e-3)/o.d0)/log(2)):k+min(1,log(d/o.d0)/log((OLCEK[k+1]?.d0>o.d1*3?o.d1:OLCEK[k+1]?.d0||o.d1)/o.d0))
}
export function kartCiz(oyun,tur){
  const s=oyun.s,W=1080,H=1350,X=540,Y=590,R0=40,R1=418
  const c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d'),ras=tohumlu((s.tohum||1)*131+Math.round(s.skor))
  const son=tur.son||s.bitti?.t||s.sure||1
  const donus=son>90?max(60,son/3.2):max(12,son/1.35)
  const c1=s.enBuyuk,en1=max(.55,kat(c1))+.1
  const yer=d=>R0+(R1-R0)*min(1,max(0,(kat(d)+.45)/(en1+.45)))
  const aci=t=>-PI/2+2*PI*t/donus
  const daire=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,2*PI)}
  // Zemin: masada demli bir akşam, Boğaz'da gece
  const zemin=[['#4a2413','#1c0d0a'],['#46281a','#190f10'],['#3b2a2c','#130f18'],['#2b2e42','#0e1020'],['#1f2f4d','#0a1022'],['#1a2c50','#070d1f'],['#14182c','#04050c']][s.bitti?.sonuc==='kazandi'?6:s.olcek]||['#1a2c50','#070d1f']
  let f=g.createRadialGradient(X,Y,60,X,Y,900)
  f.addColorStop(0,zemin[0]);f.addColorStop(1,zemin[1]);g.fillStyle=f;g.fillRect(0,0,W,H)
  for(let i=0;i<150;i++){
    const x=ras()*W,y=ras()*H*.86,b=ras()
    if(hypot(x-X,y-Y)<490)continue
    g.globalAlpha=.12+.5*b*b*b;g.fillStyle=ras()<.25?'#a9dcff':'#fff1d6';daire(x,y,.7+1.9*b*b*b);g.fill()
  }
  g.globalAlpha=1
  // Kasa: kulp, kurma kolu, çember
  g.strokeStyle='#e9a94a';g.lineWidth=9;g.beginPath();g.ellipse(X,62,46,38,0,PI*.8,PI*2.2);g.stroke()
  g.fillStyle='#e9a94a';g.beginPath();g.roundRect(X-27,86,54,30,8);g.fill()
  g.fillStyle=zemin[1];for(let i=-2;i<3;i++)g.fillRect(X+i*10-1.5,90,3,22)
  f=g.createRadialGradient(X,Y,20,X,Y,466);f.addColorStop(0,'#05060c');f.addColorStop(.75,'#090b16');f.addColorStop(1,'#0e1120')
  g.fillStyle=f;daire(X,Y,466);g.fill()
  f=g.createLinearGradient(X-400,Y-400,X+400,Y+400);f.addColorStop(0,'#ffe2a6');f.addColorStop(.45,'#c8822f');f.addColorStop(1,'#ffcf7d')
  g.strokeStyle=f;g.lineWidth=13;daire(X,Y,470);g.stroke()
  g.lineWidth=2;g.globalAlpha=.5;daire(X,Y,455);g.stroke();g.globalAlpha=1
  for(let i=0;i<60;i++){
    const a=i*PI/30,b=i%5===0
    g.strokeStyle='#fff1d6';g.globalAlpha=b?.8:.32;g.lineWidth=b?4:2
    g.beginPath();g.moveTo(X+cos(a)*(b?430:438),Y+sin(a)*(b?430:438));g.lineTo(X+cos(a)*447,Y+sin(a)*447);g.stroke()
  }
  // Ölçek halkaları
  g.lineWidth=1.5
  OLCEK.forEach((o,k)=>{if(k&&o.d0<c1){g.globalAlpha=.2;g.strokeStyle='#fff1d6';daire(X,Y,yer(o.d0));g.stroke()}})
  g.globalAlpha=1
  // Bir izi, kalınlığı boyla değişen tek bir şerit yap
  function hat(iz){
    const p=[];let mx=0,mz=0,ol=-1
    for(const a of iz){
      const d0=OLCEK[a.olcek]?.d0||a.cap
      if(ol!==a.olcek){ol=a.olcek;mx=a.x;mz=a.z}
      mx+=(a.x-mx)*.09;mz+=(a.z-mz)*.09
      const sap=11*tanh((a.x-mx+.7*(a.z-mz))/(d0*4))
      p.push({t:a.t,r:yer(a.cap)+sap,k:3.2+4.6*min(1.4,log(max(1,a.cap/(d0*.5))))})
    }
    for(let n=0;n<2;n++)for(let i=1;i<p.length-1;i++)p[i].r=(p[i-1].r+2*p[i].r+p[i+1].r)/4
    for(const q of p){const a=aci(q.t);q.x=X+cos(a)*q.r;q.y=Y+sin(a)*q.r}
    return p
  }
  function serit(p,kat,ek,renk,alfa){
    if(p.length<3)return
    const sol=[],sag=[]
    for(let i=0;i<p.length;i++){
      const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=hypot(dx,dy)||1
      const k=(p[i].k*kat+ek)*.5*min(1,(i+1)/9,(p.length-i)/5)
      sol.push([p[i].x-dy/l*k,p[i].y+dx/l*k]);sag.push([p[i].x+dy/l*k,p[i].y-dx/l*k])
    }
    g.beginPath();sol.concat(sag.reverse()).forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))
    g.closePath();g.globalAlpha=alfa;g.fillStyle=renk;g.fill();g.globalAlpha=1
  }
  const sen=hat(tur.iz),altin=g.createRadialGradient(X,Y,R0,X,Y,R1)
  altin.addColorStop(0,'#c8691f');altin.addColorStop(.5,'#f6a93c');altin.addColorStop(1,'#ffe3a4')
  // Yutulan her şey ize bir kıl bırakır
  const bul=t=>{let a=0,b=sen.length-1;while(b-a>1){const m=(a+b)>>1;if(sen[m].t<t)a=m;else b=m}return sen[a]}
  g.lineCap='round'
  if(sen.length)for(const y of tur.yutma){
    const q=bul(y.t),a=aci(y.t)+(ras()-.5)*.02,b=min(1.3,y.boy),r=q.r+q.k*.5+3,u=r+5+25*b
    g.globalAlpha=.22+.4*min(1,b);g.strokeStyle='#ffd694';g.lineWidth=1.1+1.6*b
    g.beginPath();g.moveTo(X+cos(a)*r,Y+sin(a)*r);g.lineTo(X+cos(a)*u,Y+sin(a)*u);g.stroke()
    if(b>.7){g.fillStyle='#fff1d6';daire(X+cos(a)*(u+5),Y+sin(a)*(u+5),1.6+2*b);g.fill()}
  }
  g.globalCompositeOperation='lighter'
  serit(sen,1.6,22,'#e07b1c',.10);serit(sen,1.3,9,'#f09a30',.17)
  const yanki=tur.yanki.map(hat)
  for(const y of yanki){serit(y,1.5,20,'#2f8fe0',.14);serit(y,1.2,8,'#4fb4ff',.2)}
  g.globalCompositeOperation='source-over'
  serit(sen,1,0,altin,1)
  for(const y of yanki)serit(y,.8,0,'#8fd6ff',1)
  const delik=(x,y,r,renk,kal)=>{
    g.fillStyle='#020308';daire(x,y,r+kal);g.fill();g.fillStyle='#000';daire(x,y,r);g.fill()
    g.strokeStyle=renk;g.lineWidth=kal;daire(x,y,r);g.stroke()
    g.globalAlpha=.3;g.lineWidth=2;daire(x,y,r+kal+4);g.stroke();g.globalAlpha=1
  }
  // Birleşmeler: iki halkanın kesişmesi
  for(const b of tur.birles){
    const q=bul(b.t),r=9+8*min(1,b.pay)
    delik(q.x+r*.7,q.y-r*.4,r*max(.55,min(1,b.pay)),'#8fd6ff',4);delik(q.x-r*.3,q.y+r*.2,r,'#ffc861',4.5)
  }
  const q=sen.at(-1)
  if(q){
    if(s.bitti?.neden==='yanki'||s.bitti?.neden==='rakip'){delik(q.x-10,q.y+8,17,'#ffc861',5);delik(q.x+9,q.y-7,29,s.bitti.neden==='yanki'?'#8fd6ff':'#ff4b36',6)}
    else delik(q.x,q.y,s.bitti?.sonuc==='kazandi'?38:24,'#ffd98f',s.bitti?.sonuc==='kazandi'?8:6)
  }
  // Ölçek adları halkanın üstünde
  g.textAlign='center';g.textBaseline='middle';g.font='700 21px '+YAZI;g.lineJoin='round'
  OLCEK.forEach((o,k)=>{
    if(!k||o.d0>=c1)return
    const r=yer(o.d0),a=PI*.68,x=X+cos(a)*r,y=Y+sin(a)*r
    g.strokeStyle='#080a14';g.lineWidth=8;g.strokeText(o.ad,x,y);g.fillStyle='#fff1d6';g.globalAlpha=.86;g.fillText(o.ad,x,y);g.globalAlpha=1
  })
  // Söz
  g.textAlign='left';g.textBaseline='alphabetic'
  const m=kartMetni(s)
  let bo=66;g.font='900 '+bo+'px '+YAZI
  const en=max(...m.map(a=>g.measureText(a).width))
  if(en>936){bo=Math.floor(bo*936/en);g.font='900 '+bo+'px '+YAZI}
  g.fillStyle='#fff1d6';g.fillText(m[0],72,1172);g.fillText(m[1],72,1172+bo*1.2)
  g.font='900 32px '+YAZI;g.fillStyle='#ffc861';g.fillText('DEM',74,1312)
  return c
}
// ---- Sonuç ekranının grafiği ----
// Bir izin t anındaki boyu, iki örneğin arası düz.
export function boyda(iz,t){
  let a=0,b=iz.length-1
  while(b-a>1){const m=(a+b)>>1;if(iz[m].t<=t)a=m;else b=m}
  const p=iz[a],q=iz[b]
  return p.cap+(q.cap-p.cap)*(q.t>p.t?max(0,min(1,(t-p.t)/(q.t-p.t))):0)
}
const R={sen:'#ffc04d',yanki:'#8fd6ff',rakip:'#ff4b36',yazi:'#fff1d6',gece:'#0b0f1d'},n1=x=>+x.toFixed(1)
// Yazıları ölçer ve adaylar içinde çizgilere, işaretlere, öteki yazılara en az değen yere koyar.
// cizgiler: x -> y veren işlevler, çizginin olmadığı yerde NaN.
function yazici(W,H,p,olc,cizgiler){
  const dolu=[]
  let svg=''
  const degen=(a,b,c,d)=>{
    let k=0
    for(const f of cizgiler)for(let x=a,q=f(a),y;x<c;x+=2.5,q=y){y=f(x+2.5);if(max(q,y)>b-2&&min(q,y)<d+2)k++}
    for(const q of dolu)if(a<q[2]+3&&c>q[0]-3&&b<q[3]&&d>q[1])k+=40
    return k
  }
  const yaz=(t,x,y,renk=R.yazi,alfa=1)=>{
    dolu.push([x,y-p*.76,x+olc(t,p),y+p*.22])
    svg+=`<text x="${n1(x)}" y="${n1(y)}" font-size="${n1(p)}" fill="${renk}"${alfa<1?` fill-opacity="${alfa}"`:''}>${t}</text>`
  }
  return {
    dolu,yaz,
    // yerler: [sol, taban, ceza]. sart değilse ve boş yer yoksa yazı hiç konmaz.
    koy(t,yerler,sart,alfa){
      const w=olc(t,p);let en
      for(const [x0,y0,ceza] of yerler){
        const x=max(1,min(W-1-w,x0)),y=max(p*.8,min(H-p*.24,y0))
        const k=3*degen(x,y-p*.76,x+w,y+p*.22)+ceza+.3*abs(x-x0)+3*abs(y-y0)
        if(!en||k<en.k)en={k,x,y}
      }
      if(sart||en.k<20)yaz(t,en.x,en.y,R.yazi,alfa)
    },
    get svg(){return `<g font-weight="700" stroke="${R.gece}" stroke-opacity=".8" stroke-width="3.4" paint-order="stroke">${svg}</g>`}
  }
}
const cerceve=(W,H,ic)=>`<svg viewBox="0 0 ${W} ${H}" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ic}</svg>`
const cizgi=(d,renk)=>`<path d="${d}" stroke="${R.gece}" stroke-opacity=".75" stroke-width="6.5"/><path d="${d}" stroke="${renk}" stroke-width="3"/>`
// Hatanın saniyesi. Yatay zaman, dikey boy; ikisi de düz, boy sıfırdan başlar:
// çizgilerin arası ne kadar açıksa fark o kadar.
// v: {t0,t1,sen,o?,ad?,renk?,an?:{t,cap,soz,alt},dip?:{t,cap},darbe?:[t]}, izler [{t,cap}]
export function grafikCiz(v,W,H,olc){
  const p=max(12.5,min(17,W/27)),{t0,t1,an}=v,renk=R[v.renk]
  const x0=4,x1=W-14-min(W*.3,max(olc('Sen',p),v.o?olc(v.ad,p):0)),y0=H-p-9,y1=9
  const ic=iz=>[...(iz[0].t<=t0?[{t:t0,cap:boyda(iz,t0)}]:[]),...iz.filter(q=>q.t>t0&&q.t<t1),{t:t1,cap:boyda(iz,t1)}]
  const sen=ic(v.sen),o=v.o&&ic(v.o)
  const en=max(...sen.map(q=>q.cap),...(o||[]).map(q=>q.cap),1e-6)
  const X=t=>x0+(t-t0)/(t1-t0)*(x1-x0),Y=c=>y0-c/en*(y0-y1)
  const yol=a=>a.map((q,i)=>(i?'L':'M')+n1(X(q.t))+' '+n1(Y(q.cap))).join('')
  const oku=iz=>x=>{const t=t0+(x-x0)/(x1-x0)*(t1-t0);return t<iz[0].t||t>t1?NaN:Y(boyda(iz,t))}
  const y=yazici(W,H,p,olc,(o?[sen,o]:[sen]).map(oku))
  let s=`<path d="M${x0} ${n1(y0)}H${n1(x1)}" stroke="${R.yazi}" stroke-opacity=".3"/>`
  // Uçtaki adlar: üst üste binecekse ikisi de yarım pay kayar.
  const ara=p*1.12
  let ys=Y(sen.at(-1).cap)+p*.35,yo=o?Y(o.at(-1).cap)+p*.35:-99
  if(ys-yo<ara){const k=(ara-ys+yo)/2;ys+=k;yo-=k}
  if(ys>y0){yo-=ys-y0;ys=y0}
  if(o&&yo<p*.85){ys=max(ys,p*.85+ara);yo=p*.85}
  y.yaz('Sen',x1+10,ys,R.sen)
  if(o)y.yaz(v.ad,x1+10,yo,renk)
  s+=`<path d="${yol(sen)}V${n1(y0)}H${n1(X(sen[0].t))}Z" fill="${R.sen}" fill-opacity=".1"/>`
  // Seni geçtiği andan sona kadar aradaki fark
  if(o&&an)s+=`<path d="${yol([an,...o.filter(q=>q.t>an.t),...sen.filter(q=>q.t>an.t).reverse(),{t:an.t,cap:boyda(sen,an.t)}])}Z" fill="${renk}" fill-opacity=".26"/>`
  if(v.dip){
    const a=X(max(t0,v.dip.t)),b=Y(v.dip.cap)
    s+=`<path d="M${n1(a)} ${n1(b)}H${n1(x1)}" stroke="${R.rakip}" stroke-width="1.8" stroke-dasharray="6 5"/>`
    y.dolu.push([a,b-1,x1,b+1])
  }
  if(an){
    const a=X(an.t),b=Y(an.cap)
    s+=`<path d="M${n1(a)} ${n1(b)}V${n1(y0+3)}" stroke="${R.yazi}" stroke-opacity=".55" stroke-width="1.5"/>`
    y.dolu.push([a,b,a,y0],[a-6,b-6,a+6,b+6])
  }
  s+=(o?cizgi(yol(o),renk):'')+cizgi(yol(sen),R.sen)
  const nokta=(t,c,r,f)=>`<circle cx="${n1(X(t))}" cy="${n1(Y(c))}" r="${r}" fill="${f}" stroke="${R.gece}" stroke-width="2"/>`
  for(const t of v.darbe||[])s+=nokta(t,boyda(sen,t),4,R.rakip)
  s+=nokta(t1,sen.at(-1).cap,4.8,R.sen)+(o?nokta(t1,o.at(-1).cap,4.8,renk):'')
  if(an){
    const a=X(an.t),b=Y(an.cap),w=olc(an.soz,p),wa=olc(an.alt,p),yer=[]
    // Önce halkanın üstü, sonra altında dikey çizginin iki yanı
    for(let i=0;i<4;i++)for(const k of [.5,.8,.2])yer.push([a-w*k,b-12-i*p*.6,i*1.5+(k===.5?0:.5)])
    for(let i=0;i<6;i++)for(const c of [a-w-9,a+9])yer.push([c,b+p*.9+i*p*.6,2+i*.8+(c>a?.3:0)])
    y.koy(an.soz,yer,true)
    y.yaz(an.alt,max(1,min(W-1-wa,a-wa/2)),H-4,R.yazi,.8)
    s+=`<circle class="halka" cx="${n1(a)}" cy="${n1(b)}" r="7" fill="${R.gece}" fill-opacity=".35" stroke="${R.yazi}" stroke-width="2.6"/>`
  }
  if(v.dip){
    const a=X(max(t0,v.dip.t)),b=Y(v.dip.cap),w=olc('Sönme çizgisi',p),yer=[]
    for(const k of [0,.33,.66,1])yer.push([a+2+(x1-a-w-8)*k,b+p*1.05,k],[a+2+(x1-a-w-8)*k,b-p*.45,1.5+k])
    y.koy('Sönme çizgisi',yer,false,.8)
  }
  return cerceve(W,H,s+y.svg)
}
// Kazananın yolu: çaydan Ay'a tırmanış, sonra geri sarıp çaya iniş. Burada her ölçek eşit
// bir kuşak, yoksa Ay'ın yanında bütün şehir düz çizgi kalırdı.
// v: {sen:[{t,cap,olcek}],donus:[{t,cap}],alt}
export function yolCiz(v,W,H,olc){
  const p=max(11.5,min(15.5,W/30)),x0=5,x1=W-32,y0=H-p-9,y1=11,xt=x0+(x1-x0)*.85
  const {sen,donus}=v,son=sen.at(-1),T=son.t||1,D=donus.at(-1)?.t||1,ust=max(...sen.map(q=>kat(q.cap)),1)
  const Y=c=>y0-max(0,kat(c)+.4)/(ust+.4)*(y0-y1),A=t=>x0+t/T*(xt-x0),B=t=>xt+t/D*(x1-xt)
  let sx=-9,yol='',don=''
  for(const q of sen){const x=A(q.t);if(x-sx>1.2||q===son){yol+=(yol?'L':'M')+n1(x)+' '+n1(Y(q.cap));sx=x}}
  for(const q of donus){const x=B(q.t);if(x-sx>.8||q===donus.at(-1)){don+='L'+n1(x)+' '+n1(Y(q.cap));sx=x}}
  const y=yazici(W,H,p,olc,[x=>x<x0||x>xt?NaN:Y(boyda(sen,(x-x0)/(xt-x0)*T)),x=>x<xt||x>x1||!donus.length?NaN:Y(boyda(donus,(x-xt)/(x1-xt)*D))])
  const tepe=n1(Y(son.cap))
  let s=`<path d="${yol}${don}V${n1(y0)}H${x0}Z" fill="${R.sen}" fill-opacity=".13"/><path d="M${x0} ${n1(y0)}H${n1(x1)}" stroke="${R.yazi}" stroke-opacity=".3"/><path d="M${n1(xt)} ${tepe}V${n1(y0+3)}" stroke="${R.yazi}" stroke-opacity=".45" stroke-width="1.5"/>`
  y.dolu.push([xt,+tepe,xt,y0])
  s+=cizgi(yol,R.sen)+(don?cizgi('M'+n1(xt)+' '+tepe+don,R.yanki):'')
  const yer=OLCEK.map((o,k)=>k&&sen.find(q=>q.olcek>=k)).map((q,k)=>q&&[A(q.t),Y(OLCEK[k].d0),OLCEK[k].ad])
  for(const q of yer)if(q){
    s+=`<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="4" fill="${R.sen}" stroke="${R.gece}" stroke-width="2"/>`
    y.dolu.push([q[0]-3,q[1]-3,q[0]+3,q[1]+3])
  }
  // Adlar tırmanışın altına, sığmazsa üstüne
  for(const q of yer)if(q){
    const [a,b,ad]=q,w=olc(ad,p)
    y.koy(ad,[[a+7,b+p*1.02,0],[a+7,b+p*1.6,1],[a-w-7,b-p*.4,1.5],[a-w-4,b-p*.9,2],[a+3,b+p*2.2,2.5],[a-w*.7,b-p*1.2,3],[a-w*.5,b-p*2.1,4]],false,.92)
  }
  y.yaz(v.alt,xt-olc(v.alt,p)/2,H-4,R.yazi,.8)
  // İnce belli bardak, tabağı ve buğusu
  const g=x1+15,c=(...a)=>a.map((q,i)=>n1(i%2?y0+q:g+q)).join(' ')
  s+=`<path d="M${c(-6.5,-21)}C${c(-5,-13,-3,-13,-4.5,-8)}C${c(-6.5,-3,-4,-1,-3,-1)}H${n1(g+3)}C${c(4,-1,6.5,-3,4.5,-8)}C${c(3,-13,5,-13,6.5,-21)}Z" fill="#c4521a" stroke="${R.yazi}" stroke-width="1.6"/><path d="M${c(-11,1)}H${n1(g+11)}" stroke="${R.yazi}" stroke-width="2.4"/>`
  s+=`<path class="bugu" d="M${c(-2.5,-26)}q-3 -4 0 -8t0 -8M${c(3,-26)}q-3 -4 0 -8t0 -8" stroke="${R.yazi}" stroke-opacity=".7" stroke-width="1.5"/>`
  return cerceve(W,H,s+y.svg)
}
