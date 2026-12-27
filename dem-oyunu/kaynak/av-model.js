// Yemlerin modelleri. Hepsi metre, tabanı y=0, önü +z. Az üçgen, yuvarlak kenar, uzaktan seçilen renk.
import * as T from 'three'
import {grup,ekle,kutu,sil,top,halka,boru,cubuk,mal,PI,TAU} from './bicim.js'

const {sin,cos}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)
// Kenarı yuvarlak kutu: 108 üçgen, tek pah, yumuşak normal.
function yum(g,m,x,y,z,w,h,d,r=Math.min(w,h,d)*.22,rx,ry,rz){
  const ge=new T.BoxGeometry(1,1,1,3,3,3),p=ge.attributes.position,n=ge.attributes.normal
  const al=(v,b)=>Math.abs(v)>.3?Math.sign(v)*b/2:Math.sign(v)*(b/2-r)
  const a=V(),b=V()
  for(let i=0;i<p.count;i++){
    a.set(al(p.getX(i),w),al(p.getY(i),h),al(p.getZ(i),d))
    b.set(Math.max(r-w/2,Math.min(w/2-r,a.x)),Math.max(r-h/2,Math.min(h/2-r,a.y)),Math.max(r-d/2,Math.min(d/2-r,a.z)))
    a.sub(b).normalize();n.setXYZ(i,a.x,a.y,a.z)
    a.multiplyScalar(r).add(b);p.setXYZ(i,a.x,a.y,a.z)
  }
  return ekle(g,ge,m,x,y,z,rx,ry,rz)
}
// Çevrilerek açılan gövde: [yarıçap, yükseklik] dizisi.
const torna=(g,m,p,n=14,x=0,y=0,z=0)=>ekle(g,new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n),m,x,y,z)
// Yandan görünüşü verilen dilim, kalınlığı x yönünde. p: [z,y]
function dilim(g,m,p,w,x=0,y=0,z=0,ry=0){
  const s=new T.Shape(p.map(q=>new T.Vector2(-q[0],q[1])))
  const ge=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false}).translate(0,0,-w/2).rotateY(PI/2)
  return ekle(g,ge,m,x,y,z,0,ry)
}
function teker(g,m,j,x,y,z,r,en){
  sil(g,m,x,y,z,r,r,en,12,0,0,PI/2)
  sil(g,j,x,y,z,r*.55,r*.55,en*1.12,8,0,0,PI/2)
}
// Tekne gövdesi: kesitleri baştan kıça daralan, içi açık ya da güverteli kabuk.
function tekne(g,m,L,W,H,guverte,ust,dip=.55,kic=.72){
  const n=9,p=[],ix=[]
  const ke=i=>{const u=i/(n-1);return {z:-L/2+u*L,w:W/2*(u<.45?kic+(1-kic)*sin(u/.45*PI/2):Math.pow(cos((u-.45)/.55*PI/2),.62)),y:H*(1+.34*Math.pow(Math.max(0,u-.4)/.6,2))}}
  for(let i=0;i<n;i++){
    const k=ke(i)
    p.push(-k.w,k.y,k.z,-k.w*dip,0,k.z*.93,k.w*dip,0,k.z*.93,k.w,k.y,k.z)
    if(i<n-1){const a=i*4,b=a+4;for(let j=0;j<3;j++)ix.push(a+j,a+j+1,b+j,b+j,a+j+1,b+j+1)}
  }
  ix.push(0,2,1,0,3,2)
  const yap=(p,ix,m)=>{let ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(p,3));ge.setIndex(ix);ge=ge.toNonIndexed();ge.computeVertexNormals();return ekle(g,ge,m)}
  yap(p,ix,m)
  const q=[],jx=[]
  for(let i=0;i<n;i++){const k=ke(i);q.push(-k.w*.99,k.y-guverte,k.z*.985,k.w*.99,k.y-guverte,k.z*.985);if(i<n-1){const a=i*2;jx.push(a,a+2,a+1,a+1,a+2,a+3)}}
  yap(q,jx,ust)
  const kup=mal(0xfff3dc,.45)
  for(const s of [-1,1])boru(g,kup,Array.from({length:n},(_,i)=>{const k=ke(i);return [s*k.w,k.y,k.z]}),W*.028,12,4)
}
const R={
  krem:0xfff0d2,ak:0xf6efe2,kirmizi:0xd8301f,nar:0xb81c2c,turuncu:0xf47a1c,sari:0xffc02a,yesil:0x3f8a3c,cimen:0x7fb53e,firuze:0x149a97,
  mavi:0x1f6fae,lacivert:0x173f68,mor:0x7c3f7d,pembe:0xf08a9c,ahsap:0xb0713a,ceviz:0x7a4424,demir:0x2b3338,celik:0xa9b4b8,altin:0xe2a93a,bakir:0xc8693a,kil:0xc25f38,lastik:0x15191d,hasir:0xdcae62
}
const b=(ad,r=.5,k=0,e=0)=>mal(R[ad]??ad,r,k,'',e)

const M={
  // ---- Masa ----
  avZeytin(){const g=grup(),m=b(0x6b7d1e,.22),n=b('kirmizi',.35)
    top(g,m,0,.0105,0,.0105,.0105,.0145,14);sil(g,n,0,.0112,.0136,.0036,.0042,.003,8,PI/2);return g},
  avFindik(){const g=grup();top(g,b(0xb4672a,.32),0,.0112,0,.0112,.0112,.0112,12);sil(g,b(0xe6c08a,.7),0,.0035,0,.0092,.0056,.006,10)
    ekle(g,new T.ConeGeometry(.004,.007,8),b(0x8a4a1c,.4),0,.0245,0);return g},
  avLokum(){const g=grup();yum(g,b('pembe',.42),0,.0125,0,.029,.025,.029,.005);yum(g,b(0xfff8f2,.95),0,.0252,0,.025,.0022,.025,.001)
    const f=b(0x8bb03c,.6);for(const [x,z] of [[-.007,.004],[.006,-.006],[.004,.008]])top(g,f,x,.0262,z,.0032,.0014,.0022,6);return g},
  avPul(k){const g=grup(),m=b(k?0xb92a1c:0xfbe9c4,.24),n=b(k?0x7c1410:0xd8b678,.3)
    torna(g,m,[[0,0],[.0175,0],[.0195,.002],[.0195,.007],[.0178,.0092],[.0135,.0092],[.0125,.0078],[0,.0078]],22)
    halka(g,n,0,.0079,0,.0086,.0009,18,4);return g},
  avPulK(){return M.avPul(1)},
  avPara(){const g=grup(),m=b('altin',.24,.75),c=b(0xdfe4e2,.22,.7)
    for(let i=0;i<3;i++){sil(g,i%2?c:m,.0018*sin(i*2.4),.0021+i*.0042,.0018*cos(i*2.4),.0165,.0165,.0038,20);halka(g,i%2?c:m,.0018*sin(i*2.4),.0041+i*.0042,.0018*cos(i*2.4),.0149,.0009,18,4)}return g},
  avLimon(){const g=grup(),k=b('sari',.4),i=b(0xfff2ae,.4),d=b(0xffd84d,.25)
    sil(g,k,0,.006,0,.036,.036,.012,24);sil(g,i,0,.0064,0,.0325,.0325,.0124,24)
    for(let j=0;j<8;j++){const a=j*TAU/8;const s=new T.CylinderGeometry(.0275,.0275,.013,4,1,false,a+.07,TAU/8-.14);ekle(g,s,d,.0022*sin(a+TAU/16),.0068,.0022*cos(a+TAU/16))}return g},
  avBaklava(){const g=grup(),h=b(0xd98a2b,.32),k=b(0xf4c265,.38),f=b(0x78a02c,.7)
    const e=(m,y,s,t)=>{const p=new T.Shape([[0,.046],[.031,0],[0,-.046],[-.031,0]].map(q=>new T.Vector2(q[0]*s,q[1]*s)));ekle(g,new T.ExtrudeGeometry(p,{depth:t,bevelEnabled:false}).rotateX(-PI/2),m,0,y,0)}
    for(let i=0;i<5;i++)e(i%2?h:k,i*.0052,1-.012*i-(i%2)*.03,.0052);e(b(0xc8701c,.2),.026,.93,.003);top(g,f,0,.03,0,.0125,.004,.018,8);return g},
  avKibrit(){const g=grup(),k=b('ak',.7),u=b('kirmizi',.5)
    yum(g,b('mavi',.55),0,.0095,0,.062,.018,.042,.0016);yum(g,k,.012,.0092,0,.062,.0135,.0385,.001);yum(g,u,-.004,.0189,0,.036,.0009,.03,.0004);sil(g,b('sari',.5),-.004,.0194,0,.0092,.0092,.001,14)
    for(let i=0;i<4;i++){kutu(g,b(0xe9c98f,.8),.036,.0172,-.012+i*.008,.018,.0024,.0024);top(g,u,.045,.0172,-.012+i*.008,.0032,.0027,.0027,6)}return g},
  // ---- Bahçe ----
  avPortakal(){const g=grup();top(g,b(0xff8412,.42),0,.062,0,.066,.062,.066,14);const y=b('yesil',.5);sil(g,y,0,.125,0,.006,.008,.012,6);top(g,y,.026,.128,.004,.028,.004,.014,8,0,0,.2);return g},
  avTop(){const g=grup(),r=.115,k=[b('kirmizi',.34),b('ak',.34),b('mavi',.34),b('ak',.34),b('sari',.34),b('ak',.34)]
    for(let i=0;i<6;i++)ekle(g,new T.SphereGeometry(r,4,10,i*TAU/6,TAU/6),k[i],0,r,0);sil(g,k[1],0,r*1.985,0,.024,.03,.006,10);g.children.forEach(o=>{});return g},
  avKarpuz(){const g=grup(),a=b(0x2f7a33,.36),c=b(0x14431f,.36),r=.15
    for(let i=0;i<12;i++)ekle(g,new T.SphereGeometry(1,2,9,i*TAU/12,TAU/12).scale(r,r*.92,r),i%2?a:c,0,r*.92,0)
    cubuk(g,b(0x8c8a3c,.7),V(0,.27,0),V(.02,.31,.01),.007,5);return g},
  avKarpuzDilim(){const g=grup(),n=12,y=(r)=>Array.from({length:n+1},(_,i)=>[r*cos(PI*i/n),r-r*sin(PI*i/n)+0])
    dilim(g,b(0x2f7a33,.4),y(.17),.075);dilim(g,b(0xf4f3cf,.5),y(.155),.079,0,.016);dilim(g,b(0xef3a34,.34),y(.143),.083,0,.0305)
    const s=b(0x1c120e,.4);for(const q of [-1,1])for(const [z,u] of [[-.08,.12],[-.03,.085],[.03,.13],[.08,.12],[0,.06]])top(g,s,q*.042,u,z,.003,.012,.007,5);return g},
  avGazete(){const g=grup(),k=b(0xf1eadb,.85),m=b(0x4b4f55,.8)
    for(let i=0;i<4;i++)yum(g,i%2?b(0xe0d6c2,.88):k,.004*sin(i*3),.0225+i*.043,.004*cos(i*2),.24,.043,.32,.008)
    kutu(g,m,0,.1735,-.105,.19,.002,.05);for(const x of [-.05,.055])for(let i=0;i<4;i++)kutu(g,m,x,.1735,-.04+i*.042,.085,.002,.013);kutu(g,b('kirmizi',.6),0,.0875,0,.25,.177,.018);return g},
  avSaksi(k=0){const g=grup(),s=b(['kil','firuze','sari'][k%3],.5),y=b('yesil',.6),c=b(['kirmizi','pembe','nar'][k%3],.5)
    torna(g,s,[[0,0],[.055,0],[.075,.095],[.088,.097],[.088,.122],[.07,.122],[.066,.105],[0,.105]],12)
    top(g,y,0,.155,0,.085,.055,.085,8);for(let i=0;i<7;i++){const a=i*2.4,r=.03+.045*((i*5)%7)/7;top(g,c,r*cos(a),.2-.25*r+.012*(i%3),r*sin(a),.026,.022,.026,7)}return g},
  avSaksi1(){return M.avSaksi(1)},avSaksi2(){return M.avSaksi(2)},
  avGuvercin(uc=0){const g=grup(),t=b(0x8995a6,.6),k=b(0x5b6880,.6),y=b(0x3f8f7e,.35,.25),a=b(0xe5563c,.5),s=b(0x252b35,.6)
    top(g,t,0,.115,0,.062,.06,.105,12,.2);top(g,y,0,.17,.075,.036,.05,.038,10,.35);top(g,k,0,.222,.098,.031,.031,.034,10)
    ekle(g,new T.ConeGeometry(.01,.03,6),b(0xf2cf8a,.5),0,.218,.14,PI/2);for(const q of [-1,1]){top(g,b('turuncu',.3,0,.2),q*.026,.229,.108,.007,.008,.008,6);cubuk(g,a,V(q*.024,.065,.005),V(q*.026,0,.015),.006,5);kutu(g,a,q*.026,.003,.027,.03,.006,.04)}
    kutu(g,s,0,.105,-.135,.07,.012,.1,.18)
    if(!uc)for(const q of [-1,1]){top(g,k,q*.054,.12,-.018,.018,.044,.096,10,.16);kutu(g,s,q*.068,.112,-.05,.008,.014,.075,.2)}
    else for(const q of [-1,1]){const e=uc===1?.75:-.35,w=top(g,t,q*.15*cos(e),.135+.15*sin(e),-.01,.13,.012,.062,8,0,0,q*e);top(g,s,q*.25*cos(e),.135+.25*sin(e),-.022,.05,.013,.045,8,0,0,q*e)}
    return g},
  avGuvercinUc0(){return M.avGuvercin(1)},avGuvercinUc1(){return M.avGuvercin(2)},
  avTabure(){const g=grup(),a=b('ahsap',.55),h=b('hasir',.8),k=b(0xc0893f,.8),v=.15
    for(const x of [-1,1])for(const z of [-1,1])cubuk(g,a,V(x*(v+.02),0,z*(v+.02)),V(x*v,.345,z*v),.019,7)
    for(const y of [.11,.2])for(const q of [-1,1]){cubuk(g,a,V(-v,y,q*(v+.008)),V(v,y,q*(v+.008)),.0105,5);cubuk(g,a,V(q*(v+.008),y+.03,-v),V(q*(v+.008),y+.03,v),.0105,5)}
    yum(g,h,0,.335,0,.36,.045,.36,.02);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const p=.056+j*.038,q=i*PI/2;ekle(g,new T.BoxGeometry(p*1.98,.009,.013),k,p*sin(q),.3595,p*cos(q),0,q)}return g},
  avSepet(){const g=grup(),h=b('hasir',.8),k=b(0xa8692c,.8)
    torna(g,h,[[0,0],[.14,0],[.19,.17],[.2,.2],[.185,.2],[.17,.16],[0,.15]],14);for(const y of [.045,.1,.155])halka(g,k,0,y,0,.15+.28*y,.011,16,5);halka(g,k,0,.2,0,.196,.017,18,6)
    boru(g,k,[[-.19,.2,0],[-.15,.36,0],[0,.43,0],[.15,.36,0],[.19,.2,0]],.014,12,6)
    const e=[b('kirmizi',.35),b(0xffa21c,.4),b(0x8fbf3a,.4)];for(let i=0;i<7;i++){const a=i*TAU/6;top(g,e[i%3],i<6?.105*cos(a):0,i<6?.205:.245,i<6?.105*sin(a):0,.058,.055,.058,9)}return g},
  avSemaver(){const g=grup(),p=b('altin',.2,.7),k=b('bakir',.24,.65),d=b('ceviz',.5)
    torna(g,p,[[0,0],[.12,0],[.12,.025],[.07,.05],[.06,.09],[.11,.13],[.145,.22],[.15,.31],[.125,.36],[.07,.38],[.055,.45],[.075,.465],[0,.465]],16)
    halka(g,k,0,.2,0,.142,.008,18,5);halka(g,k,0,.33,0,.143,.008,18,5);for(const q of [-1,1]){halka(g,p,q*.17,.28,0,.036,.009,12,5,0);top(g,d,q*.206,.28,0,.014,.03,.014,7)}
    cubuk(g,p,V(0,.16,.13),V(0,.15,.2),.012,7);sil(g,p,0,.128,.2,.009,.012,.045,7);kutu(g,d,0,.185,.19,.05,.012,.012)
    const c=b('ak',.25);torna(g,c,[[.05,.468],[.085,.5],[.085,.545],[.04,.58],[0,.585]],12);top(g,b('kirmizi',.3),0,.6,0,.015,.015,.015,7);cubuk(g,c,V(.07,.52,0),V(.135,.565,0),.012,6);return g},
  avKedi(k=0){const g=grup(),t=b(k?0x454a52:0xe8903a,.8),a=b(0xfff1de,.8),c=b(k?0x2a2e35:0xb9601c,.8),p=b('pembe',.6)
    // Oturan kedi: gövde, göğüs, iri kafa, kıvrık kuyruk.
    top(g,t,0,.13,-.035,.105,.13,.13,12);top(g,a,0,.15,.05,.066,.1,.062,10);top(g,t,0,.32,.062,.098,.086,.086,14);top(g,a,0,.294,.128,.046,.032,.03,9);top(g,p,0,.31,.158,.011,.008,.007,6)
    for(const q of [-1,1]){ekle(g,new T.ConeGeometry(.038,.075,5),t,q*.058,.408,.055,0,0,-q*.25);ekle(g,new T.ConeGeometry(.02,.05,4),p,q*.057,.402,.071,0,0,-q*.25);top(g,b(0xbfe05a,.2,0,.25),q*.037,.334,.139,.017,.019,.009,8);top(g,b(0x0d0f12,.2),q*.037,.334,.1465,.006,.015,.004,6);top(g,a,q*.045,.024,.092,.03,.024,.045,8);kutu(g,c,q*.075,.36,.03,.05,.012,.014,0,0,-q*.5)}
    for(let i=0;i<3;i++)halka(g,c,0,.12+i*.045,-.04,.106-i*.011,.011,14,4,PI/2-.15)
    boru(g,t,[[.03,.04,-.14],[.13,.03,-.12],[.17,.03,-.01],[.12,.03,.1]],.025,12,6);top(g,a,.12,.03,.1,.026,.026,.03,7);return g},
  avKediGri(){return M.avKedi(1)},
  avKediUyur(){const g=grup(),t=b('ak',.85),c=b(0xe8903a,.85),k=b(0x3d3a3c,.85),p=b('pembe',.6)
    // Çörek gibi kıvrılmış, minderde.
    torna(g,b('firuze',.8),[[0,0],[.24,0],[.265,.03],[.24,.06],[0,.055]],16);top(g,t,0,.12,0,.19,.09,.165,14);top(g,c,-.07,.15,-.05,.11,.065,.09,9);top(g,k,.1,.14,-.07,.075,.06,.07,8)
    top(g,t,.105,.13,.12,.075,.062,.065,12);for(const q of [-1,1])ekle(g,new T.ConeGeometry(.027,.05,5),q>0?c:k,.105+q*.045,.195,.11,0,0,-q*.25);top(g,p,.112,.125,.184,.009,.007,.006,6)
    boru(g,c,[[-.17,.09,-.03],[-.19,.085,.09],[-.09,.08,.17],[.02,.085,.18]],.027,12,6);return g},
  avTepsi(){const g=grup(),p=b('celik',.2,.6),h=b(0xc4641c,.55),s=b(0xf3cf8c,.7)
    torna(g,p,[[0,.012],[0,0],[.24,0],[.26,.035],[.25,.035],[.232,.012],[0,.012]],20)
    for(let i=0;i<7;i++){const a=i*TAU/6,r=i<6?.145:0,y=i<6?.036:.036;halka(g,h,r*cos(a),y,r*sin(a),.05,.0195,12,6);for(let j=0;j<4;j++){const u=j*TAU/4+i;top(g,s,r*cos(a)+.05*cos(u),y+.019,r*sin(a)+.05*sin(u),.009,.004,.006,4)}}
    for(let i=0;i<3;i++){const a=i*TAU/3+.5;halka(g,h,.07*cos(a),.074,.07*sin(a),.05,.0195,12,6)}return g},
  avKup(){const g=grup(),k=b('kil',.7),s=b('firuze',.35)
    torna(g,k,[[0,0],[.13,0],[.2,.12],[.27,.34],[.265,.5],[.2,.66],[.13,.74],[.13,.8],[.165,.84],[.16,.86],[.12,.85],[.11,.76],[0,.74]],16)
    torna(g,s,[[.268,.36],[.279,.42],[.274,.5],[.262,.512]],16);halka(g,b('krem',.5),0,.545,0,.256,.009,18,5)
    for(const q of [-1,1])boru(g,k,[[q*.13,.78,0],[q*.27,.8,0],[q*.3,.68,0],[q*.23,.6,0]],.026,10,6);return g},
  avElArabasi(){const g=grup(),y=b('yesil',.4),d=b('ahsap',.6),l=b('lastik',.8)
    ekle(g,new T.CylinderGeometry(.52,.34,.3,4,1).rotateY(PI/4).scale(.82,1,1.05),y,0,.46,0);teker(g,l,b('sari',.4),0,.17,.47,.17,.075)
    for(const q of [-1,1]){cubuk(g,d,V(q*.05,.19,.5),V(q*.29,.5,-.78),.022,6);cubuk(g,b('demir',.5),V(q*.2,.36,-.2),V(q*.22,0,-.3),.02,6)}
    const o=b(0x4f8f3a,.7),c=['kirmizi','sari','pembe','ak','mor','turuncu'].map(q=>b(q,.5));top(g,o,0,.62,0,.3,.13,.36,9)
    for(let i=0;i<20;i++){const a=i*2.4,r=.3*Math.sqrt(i/20);top(g,c[i%6],r*cos(a),.75-.65*r*r+.02*(i%3),1.15*r*sin(a),.055,.045,.055,6)}return g},
  avMeyveKasa(){const g=grup(),t=b(0xcf9a55,.75),a=b(0xa9743a,.75),m=[b(0xff8412,.4),b('kirmizi',.35),b(0x9ac43c,.4)]
    for(let k=0;k<2;k++){const y=k*.27,x=.03*k
      for(const q of [-1,1]){for(let j=0;j<2;j++){kutu(g,t,x,y+.06+j*.12,q*.21,.66,.085,.022);kutu(g,t,x+q*.32,y+.06+j*.12,0,.022,.085,.42)}kutu(g,a,x+q*.3,y+.13,.19,.045,.26,.045);kutu(g,a,x+q*.3,y+.13,-.19,.045,.26,.045)}
      kutu(g,a,x,y+.02,0,.64,.025,.4)}
    for(let i=0;i<15;i++)top(g,m[(i/5)|0],-.22+(i/5|0)*.25+.03+(i%2)*.055,.5+(i%5===2?.05:0),-.15+(i%5)*.075,.068,.066,.068,8);return g},
  // ---- Sokak ----
  avKuka(){const g=grup(),t=b('turuncu',.5),a=b('ak',.4);yum(g,b('lastik',.8),0,.03,0,.46,.06,.46,.025)
    const p=[.17,.135,.1,.066,.035],y=[.06,.24,.42,.58,.74];for(let i=0;i<4;i++)sil(g,i%2?a:t,0,(y[i]+y[i+1])/2,0,p[i+1],p[i],y[i+1]-y[i],14);top(g,t,0,.74,0,.036,.02,.036,8);return g},
  avSandik(){const g=grup(),t=b(0xc98c4a,.7),k=b('ceviz',.7);yum(g,t,0,.33,0,.62,.62,.62,.02);for(const q of [-1,1]){for(const u of [-1,1]){kutu(g,k,q*.29,.33,u*.312,.09,.66,.03);kutu(g,k,u*.312,.33,q*.29,.03,.66,.09);kutu(g,k,0,.33+q*.28,u*.316,.6,.08,.028);kutu(g,k,u*.316,.33+q*.28,0,.028,.08,.6)}kutu(g,k,0,.33,q*.314,.09,.74,.02,0,0,.78)}
    kutu(g,b('kirmizi',.5),0,.645,0,.3,.01,.3);return g},
  avVaril(){const g=grup(),m=b('mavi',.36,.2),k=b('sari',.4);torna(g,m,[[0,0],[.3,0],[.31,.03],[.29,.05],[.29,.3],[.315,.32],[.29,.34],[.29,.62],[.315,.64],[.29,.66],[.29,.92],[.31,.94],[.3,.97],[.27,.95],[0,.95]],16)
    sil(g,k,0,.48,0,.294,.294,.15,16);sil(g,b('demir',.4),.13,.965,.08,.045,.045,.03,8);return g},
  avBisiklet(){const g=grup(),k=b('kirmizi',.35),l=b('lastik',.8),c=b('celik',.25,.6),d=b('ceviz',.6),r=.33
    for(const z of [-.53,.53]){halka(g,l,0,r,z,r-.02,.03,20,6,0,PI/2);halka(g,c,0,r,z,r-.055,.01,18,4,0,PI/2);for(let i=0;i<4;i++)ekle(g,new T.BoxGeometry(.008,2*r-.1,.008),c,0,r,z,i*PI/4);sil(g,c,0,r,z,.04,.04,.09,8,0,0,PI/2)}
    const A=V(0,.33,-.53),B=V(0,.33,-.08),C=V(0,.82,-.24),D=V(0,.84,.34),E=V(0,.33,.53);for(const [p,q] of [[A,B],[A,C],[B,C],[C,D],[B,D],[D,E]])cubuk(g,k,p,q,.026,6)
    cubuk(g,c,D,V(0,1.02,.29),.018,6);cubuk(g,c,V(-.27,1.03,.24),V(.27,1.03,.24),.018,6);top(g,d,0,.93,-.27,.085,.035,.14,8);cubuk(g,c,C,V(0,.92,-.27),.017,5)
    sil(g,k,0,r-.0,-.08,.085,.085,.03,10,0,0,PI/2);ekle(g,new T.CylinderGeometry(.17,.12,.2,10),b('hasir',.8),0,.9,.52);return g},
  avMotor(k=0){const g=grup(),m=b(k?'firuze':'kirmizi',.28,.1),a=b('ak',.35),l=b('lastik',.8),c=b('celik',.22,.65),d=b('ceviz',.6)
    for(const z of [-.55,.6]){sil(g,l,0,.24,z,.24,.24,.13,16,0,0,PI/2);sil(g,c,0,.24,z,.13,.13,.145,10,0,0,PI/2)}
    top(g,m,0,.5,-.45,.24,.27,.42,12);yum(g,m,0,.3,.06,.38,.09,.6,.03);dilim(g,a,[[.3,.32],[.42,.34],[.52,.98],[.42,1]],.42);top(g,m,0,.45,.6,.11,.13,.26,10)
    yum(g,d,0,.79,-.38,.29,.1,.66,.045);cubuk(g,c,V(0,.9,.5),V(0,1.05,.43),.035,7);cubuk(g,l,V(-.34,1.07,.39),V(.34,1.07,.39),.025,6);top(g,c,0,1,.53,.1,.1,.07,10);top(g,b(0xfff2c0,.2,0,1.2),0,1,.58,.075,.075,.035,9)
    yum(g,a,0,.95,-.84,.38,.32,.32,.06);sil(g,c,.2,.28,-.55,.04,.045,.4,8,PI/2);return g},
  avMotorM(){return M.avMotor(1)},
  avCop(){const g=grup(),m=b(0x2f8f4e,.5),k=b(0x1f6a38,.5),l=b('lastik',.8)
    ekle(g,new T.CylinderGeometry(.6,.48,.86,4).rotateY(PI/4).scale(1,1,.92),m,0,.56,0);yum(g,k,0,1.03,-.01,.92,.12,.88,.05);yum(g,k,0,1.02,.42,.5,.05,.09,.02)
    for(const x of [-.32,.32])for(const z of [-.27,.27])sil(g,l,x,.08,z,.08,.08,.06,8,0,0,PI/2);for(let i=-1;i<2;i++)kutu(g,k,i*.2,.56,.36,.05,.66,.06,.1);return g},
  avKonteyner(){const g=grup(),m=b(0xe9822a,.5),k=b(0xa9521a,.5),l=b('lastik',.8),p=b(0x1f252a,.6)
    dilim(g,m,[[-.62,.18],[.62,.18],[.78,.95],[.55,1.22],[-.55,1.22],[-.78,.95]],2.1);for(let i=0;i<6;i++)for(const q of [-1,1])kutu(g,k,-.86+i*.345,.58,q*.72,.06,.75,.08,-q*.2)
    ekle(g,new T.CylinderGeometry(.62,.62,2.14,10,1,false,PI*.5,PI),k,0,1.12,0,0,0,PI/2);top(g,p,-.5,1.36,.15,.3,.27,.3,8);top(g,p,.35,1.32,.05,.36,.25,.32,8)
    for(const x of [-.9,.9])for(const z of [-.45,.45])sil(g,l,x,.1,z,.1,.1,.09,8,0,0,PI/2);return g},
  avSergi(){const g=grup(),d=b('ahsap',.6),c=b('ceviz',.6),m=[b(0xff8412,.4),b('kirmizi',.35),b(0x9ac43c,.4),b('sari',.4),b('mor',.4)]
    for(const x of [-1,1]){for(const z of [-.5,.55])cubuk(g,c,V(x,0,z),V(x,2.02+(z<0?.22:0),z),.045,6);teker(g,b('lastik',.8),b('sari',.4),x*1.04,.3,0,.3,.09)}
    yum(g,d,0,.72,0,2.1,.16,1.15,.04);kutu(g,c,0,.95,-.28,2,.3,.5,.3)
    for(let k=0;k<5;k++)for(let i=0;i<9;i++)top(g,m[k],-.82+k*.41+((i%3)-1)*.115,.87+(2-(i/3|0))*.12,.36-(2-(i/3|0))*.23,.075,.075,.075,7)
    for(let i=0;i<8;i++){kutu(g,i%2?b('ak',.7):b('kirmizi',.7),-1.05+i*.3,2.2,.04,.3,.05,1.5,.2);sil(g,i%2?b('ak',.7):b('kirmizi',.7),-1.05+i*.3,2.03,.79,.15,.15,.05,10,PI/2)}return g},
  // ---- Kıyı ----
  avSandal(k=0){const g=grup(),m=b(['firuze','kirmizi','sari'][k],.5),i=b(0xc48a4c,.75);tekne(g,m,4.8,1.7,.72,.34,i)
    for(const z of [-1.3,-.1,1])kutu(g,b('ak',.6),0,.62,z,1.45,.07,.3);for(const q of [-1,1]){cubuk(g,b('hasir',.6),V(q*.4,.74,-.9),V(q*1.5,.66,.9),.045,5);top(g,b('hasir',.6),q*1.62,.65,1.1,.05,.12,.3,6,0,q*.55)}
    kutu(g,b('ak',.6),0,.36,0,.02,.02,.02);return g},
  avSandal1(){return M.avSandal(1)},avSandal2(){return M.avSandal(2)},
  avSamandira(k=0){const g=grup(),m=b(k?'yesil':'kirmizi',.4),a=b('ak',.45),c=b('demir',.5)
    torna(g,m,[[0,-.4],[.7,-.4],[1.05,.05],[1.05,.5],[.85,.7],[0,.75]],14);torna(g,a,[[1.06,.12],[1.09,.2],[1.09,.36],[1.06,.44]],14)
    for(let i=0;i<4;i++){const u=i*PI/2+.78;cubuk(g,c,V(.7*cos(u),.7,.7*sin(u)),V(.22*cos(u),2.5,.22*sin(u)),.06,5)}halka(g,c,0,1.6,0,.47,.05,12,4);sil(g,m,0,2.55,0,.34,.34,.14,10);sil(g,b(0xffe08a,.2,0,2.2),0,2.8,0,.2,.2,.38,10);ekle(g,new T.ConeGeometry(.32,.3,10),m,0,3.13,0);return g},
  avSamandiraY(){return M.avSamandira(1)},
  avYelkenli(k=0){const g=grup(),y=b(k?0xffb347:0xfff6e4,.75);tekne(g,b(k?'lacivert':'ak',.4),7,2.2,.95,.16,b('ahsap',.65),.4)
    yum(g,b('ak',.4),0,1.18,-.4,1.2,.5,2.3,.14);cubuk(g,b('ceviz',.5),V(0,.7,.5),V(0,8.6,.5),.075,6);cubuk(g,b('ceviz',.5),V(0,1.75,.5),V(0,1.75,-3),.055,5)
    const yel=(a,q,c,s)=>{const n=6,p=[];for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){const f=(u,v)=>{const w=1-u-v;return [s*2.6*u*w+s*1.1*v*w,a[1]*w+q[1]*u+c[1]*v,a[2]*w+q[2]*u+c[2]*v]};const h=1/n;p.push(...f(i*h,j*h),...f((i+1)*h,j*h),...f(i*h,(j+1)*h));if(j<n-i-1)p.push(...f((i+1)*h,j*h),...f((i+1)*h,(j+1)*h),...f(i*h,(j+1)*h))}
      const r=p.slice();for(let i=0;i<p.length;i+=9)for(let j=0;j<3;j++){r[i+j]=p[i+3+j];r[i+3+j]=p[i+j]}
      for(let i=0;i<r.length;i+=3)r[i]-=.05*s
      for(const w of [p,r]){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(w,3));ge.computeVertexNormals();ekle(g,ge,y)}}
    yel([0,1.85,.42],[0,1.85,-2.9],[0,8.4,.42],1);yel([0,1.3,3.3],[0,1.6,.7],[0,7.6,.6],1);kutu(g,b('kirmizi',.6),0,8.45,.2,.04,.3,.6);return g},
  avYelkenliT(){return M.avYelkenli(1)},
  avKamyon(k=0){const g=grup(),m=b(k?'mavi':'kirmizi',.32,.1),l=b('lastik',.8),j=b('celik',.3,.5),c=b(0x1c3845,.2,.5),d=b('ahsap',.65)
    kutu(g,b('demir',.6),0,.68,-.2,1.3,.26,6.8);yum(g,m,0,1.75,2.55,2.3,1.95,1.75,.28);kutu(g,c,0,2.18,3.4,1.95,.72,.08,-.1);for(const q of [-1,1]){kutu(g,c,q*1.14,2.15,2.65,.06,.62,.9);sil(g,b(0xfff0c0,.2,0,1.6),q*.78,1.15,3.43,.17,.17,.08,10,PI/2);for(const z of [2.3,-1.5,-2.65])teker(g,l,j,q*1.02,.52,z,.52,.34)}
    kutu(g,j,0,.84,3.46,2.25,.25,.16);yum(g,b('sari',.5),0,2.8,2.2,2,.14,.9,.06)
    kutu(g,d,0,1.02,-1.25,2.35,.18,4.7);for(const q of [-1,1]){kutu(g,m,q*1.15,1.45,-1.25,.09,.72,4.7);kutu(g,m,0,1.45,-1.25+q*2.32,2.35,.72,.09)}
    const p=k?b(0x2f7a33,.4):b(0xff8412,.45);for(let i=0;i<18;i++)top(g,p,((i%3)-1)*.7,1.62+(i%2)*.22,-3.05+(i/3|0)*.72,.41,.4,.41,8);return g},
  avKamyonM(){return M.avKamyon(1)},
  avTir(r='firuze'){const g=grup(),m=b(r,.5,.1),k=b('demir',.6);kutu(g,m,0,1.3,0,2.4,2.5,6);for(let i=0;i<11;i++)for(const q of [-1,1])kutu(g,m,q*1.22,1.3,-2.7+i*.54,.1,2.3,.25);for(const x of [-1.2,1.2])for(const z of [-3,3])kutu(g,k,x,1.3,z,.17,2.6,.17);for(const q of [-1,1])for(const x of [-.7,-.25,.25,.7])kutu(g,b('celik',.4,.4),x,1.3,q*3.03,.05,2.3,.05);kutu(g,b('ak',.5),0,1.7,3.02,1.1,.35,.03);return g},
  avTirK(){return M.avTir('kirmizi')},avTirS(){return M.avTir('sari')},
  avYigin(){const g=grup(),k=['kirmizi','firuze','sari','mavi','turuncu','yesil'];let i=0;for(const [x,y] of [[-1.4,0],[1.4,0],[-1.4,2.75],[1.4,2.75],[0,5.5]])for(const z of [-3.2,3.2]){if(y>5&&z<0)continue;const t=M.avTir(k[i++%6]);t.position.set(x,y+1.5,z);g.add(t)}yum(g,b('nar',.55),0,.5,0,7.4,2.2,15.4,.45);kutu(g,b('ak',.5),0,1.12,0,7.5,.22,15.2);return g},
  avRomorkor(){const g=grup(),a=b('ak',.4),k=b('kirmizi',.4),l=b('lastik',.8);tekne(g,b('lacivert',.45),15,5.4,2.3,.45,b(0xb5533a,.7),.6,.85)
    yum(g,a,0,3.4,.6,3.6,2.4,5.6,.3);yum(g,a,0,5.4,1.6,3,1.7,2.8,.25);kutu(g,b(0x1c3845,.2,.5),0,5.6,1.62,3.06,.7,2.86);yum(g,k,0,6.35,1.6,3.5,.25,3.3,.1);sil(g,k,0,5.7,-1.4,.75,.85,3,12);sil(g,b('ak',.4),0,6.3,-1.4,.79,.8,.7,12);sil(g,l,0,7.25,-1.4,.76,.76,.3,12)
    cubuk(g,b('demir',.4),V(0,6.4,1.4),V(0,9.4,1.2),.09,5);kutu(g,k,0,9,.75,.05,.6,1);for(let i=0;i<5;i++)for(const q of [-1,1])halka(g,l,q*2.68,1.9,-4.8+i*1.8,.5,.2,10,5,0,PI/2);sil(g,l,0,2.6,7,.5,.5,2.4,10,0,0,PI/2);return g},
  avVinc(){const g=grup(),m=b('sari',.4,.1),k=b('demir',.5),a=b('kirmizi',.4)
    for(const x of [-2.6,2.6])for(const z of [-2.6,2.6]){cubuk(g,m,V(x,.5,z),V(x*.55,6.4,z*.55),.34,6);teker(g,k,m,x,.45,z,.45,.5)}for(const q of [-1,1]){cubuk(g,m,V(-2.4,1.6,q*2.4),V(2.4,1.6,q*2.4),.2,5);cubuk(g,m,V(q*2.4,1.6,-2.4),V(q*2.4,1.6,2.4),.2,5)}
    sil(g,k,0,6.6,0,1.9,1.9,.5,14);yum(g,a,0,8.1,-1,3,2.6,4,.3);kutu(g,b(0x1c3845,.2,.5),0,8.5,1.1,2.4,1.1,.3);for(const q of [-1,1])cubuk(g,m,V(q*.8,7.6,1),V(q*.2,17,9.4),.23,5)
    for(let i=1;i<7;i++){const u=i/7;cubuk(g,m,V(-.8+.6*u,7.6+9.4*u,1+8.4*u),V(.8-.6*u,7.6+9.4*u,1+8.4*u),.12,4)}cubuk(g,k,V(0,17,9.4),V(0,5.5,9.4),.08,4);cubuk(g,k,V(0,9.6,-2),V(0,17,9.4),.08,4);yum(g,a,0,4.9,9.4,1,1.1,1,.2);return g},
  avKoster(){const g=grup(),a=b('ak',.4);tekne(g,b(0x9e2f24,.5),29,8,4,.7,b(0x5d7e6a,.7),.7,.86);yum(g,a,0,6.6,-10,6.4,5.6,5,.4);kutu(g,b(0x1c3845,.2,.5),0,8.2,-9.98,6.46,.9,5.06);sil(g,b('sari',.4),0,10.6,-11,1,1.1,3,12);sil(g,b('lastik',.6),0,11.7,-11,1.03,1.03,.8,12)
    for(let i=0;i<3;i++)yum(g,b(['turuncu','firuze','sari'][i],.55),0,4.2,-3.8+i*4.8,5.6,1.7,4.2,.25);cubuk(g,b('sari',.4),V(0,3.8,10.8),V(0,11,10.8),.22,6);cubuk(g,b('sari',.4),V(0,10,10.8),V(0,7.4,3.2),.16,5);return g},
  avYuzerVinc(){const g=grup(),m=b('turuncu',.45);yum(g,b('lacivert',.5),0,.9,0,13,2.6,20,.5);kutu(g,b(0x9a8a70,.8),0,2.25,0,12.2,.12,19.2);yum(g,b('ak',.4),0,4.4,-6,6,4.2,4.5,.35);kutu(g,b(0x1c3845,.2,.5),0,5.3,-5.98,6.06,1,4.56);sil(g,b('demir',.5),0,2.9,.5,2.3,2.4,1.2,14)
    for(const q of [-1,1]){cubuk(g,m,V(q*2,3.2,1.6),V(q*.5,23,10),.42,6);cubuk(g,m,V(q*2,3.2,-1.5),V(0,13,-1.8),.3,5)}for(let i=1;i<8;i++){const u=i/8,x=2-1.5*u,y=3.2+19.8*u,z=1.6+8.4*u;cubuk(g,m,V(-x,y,z),V(x,y,z),.2,4)}cubuk(g,b('demir',.4),V(0,13,-1.8),V(0,23,10),.13,4);cubuk(g,b('demir',.4),V(0,23,10),V(0,8.4,10),.13,4);yum(g,b('sari',.4),0,7.5,10,1.6,1.9,1.6,.3);return g},
  // ---- Haliç ----
  avBalon(k=0){const g=grup(),r=[[ 'kirmizi','krem'],['firuze','sari'],['mor','turuncu']][k].map(q=>b(q,.55,0,.05)),n=12
    const pr=[[0,6.6],[1.2,6.6],[2.4,8],[5.4,12.2],[7.4,16.4],[7.8,19.5],[6.9,22.8],[4.6,25.4],[1.8,26.7],[0,27]];for(let i=0;i<n;i++)ekle(g,new T.LatheGeometry(pr.map(q=>new T.Vector2(...q)),2,i*TAU/n,TAU/n),r[i%2])
    for(let i=0;i<4;i++){const a=i*PI/2+.78;cubuk(g,b('demir',.6),V(1.2*cos(a),2.4,1.2*sin(a)),V(1.7*cos(a),6.9,1.7*sin(a)),.08,4)}torna(g,b('hasir',.8),[[0,0],[1.4,0],[1.6,2.4],[1.35,2.4],[1.2,.5],[0,.4]],8);halka(g,b('ceviz',.6),0,2.4,0,1.5,.16,12,4);return g},
  avBalon1(){return M.avBalon(1)},avBalon2(){return M.avBalon(2)},
  avMavna(){const g=grup(),k=b('ceviz',.6);yum(g,b(0x7d3026,.6),0,1.3,0,11,4,36,.8);kutu(g,b(0x4b3f38,.8),0,3.36,1,9.4,.12,29);for(let i=0;i<4;i++)ekle(g,new T.ConeGeometry(4.3,3.6,12),b([0xe3c07a,0x5a544e,0xc8764a,0xe3c07a][i],.95),0,5.1,-9+i*7.2);for(const q of [-1,1])kutu(g,k,q*5,3.8,1,.5,1.1,30);yum(g,b('ak',.4),0,5.1,-15.6,5,3.8,3.4,.4);kutu(g,b(0x1c3845,.2,.5),0,5.9,-15.55,5.06,1,3.4);return g},
  avFeribot(){const g=grup(),a=b('ak',.4),c=b(0x1c3845,.2,.5);tekne(g,b('lacivert',.45),60,16,5,.5,b(0x4d6b62,.7),.7,.95);yum(g,a,0,7.6,-2,14.6,6,44,1);yum(g,a,0,12.4,-2,12,4,32,.9);yum(g,b('turuncu',.45),0,14.8,-2,13,.8,34,.3);for(const q of [-1,1])for(let i=0;i<9;i++){kutu(g,c,q*7.3,8.4,-20+i*4.5,.16,1.9,3);if(i<7)kutu(g,c,q*6,12.7,-15+i*4.4,.16,1.5,2.9)}
    yum(g,a,0,17,8,8,3.4,6,.6);kutu(g,c,0,17.5,8.05,8.1,1.3,6.1);sil(g,b('sari',.4),0,18,-9,2,2.3,6,14);sil(g,b('kirmizi',.4),0,19.6,-9,2.06,2.1,1.5,14);sil(g,b('lastik',.6),0,21,-9,2.04,2.04,.7,14);for(let i=0;i<4;i++)kutu(g,b(['kirmizi','sari','mavi','ak'][i],.4),-4.5+i*3,6,23.5,1.9,1.5,4);return g},
  avLimanVinc(){const g=grup(),m=b('kirmizi',.45),a=b('ak',.45);yum(g,b(0x59636b,.75),0,-1,0,26,4,21,.8);kutu(g,b('sari',.5),0,1.02,0,25,.12,1);for(const x of [-9,9])for(const z of [-7,7]){kutu(g,m,x,15,z,1.7,30,1.7);yum(g,b('demir',.6),x,1,z,2.6,2,4,.4)}for(const q of [-1,1]){kutu(g,m,0,14,q*7,18,1.4,1.4);kutu(g,m,q*9,20,0,1.4,1.4,14);kutu(g,m,q*2.6,31,8,1.2,2,58);cubuk(g,m,V(q*2.4,46,-4),V(q*2.6,31,34),.4,4);cubuk(g,m,V(q*2.4,46,-4),V(q*9,30,-7),.6,5);cubuk(g,m,V(q*2.4,46,-4),V(q*2.6,31,-20),.4,4)}for(let i=0;i<8;i++)kutu(g,a,0,30.6,-18+i*7.4,6,.7,1);kutu(g,m,0,30.5,0,19,1.4,1.4);yum(g,a,0,33.5,-13,7,4.6,9,.6);yum(g,b('sari',.4),0,28.6,22,4,3,4,.5);cubuk(g,b('demir',.4),V(0,28,22),V(0,17,22),.18,4);const t=M.avTir('firuze');t.position.set(0,14.4,22);t.rotation.y=PI/2;g.add(t);return g},
  avZeplin(k=0){const g=grup(),m=b(k?'firuze':'ak',.4,.05),r=b('kirmizi',.45),n=12,p=[[0,-34],[3,-32.6],[7,-25],[9.7,-13],[10.4,0],[9.8,13],[7.2,24],[4,31],[0,34]]
    for(let i=0;i<n;i++)ekle(g,new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),2,i*TAU/n,TAU/n).rotateX(PI/2),i%4===0?r:m,0,17,0);for(let i=0;i<4;i++){const a=i*PI/2;ekle(g,new T.BoxGeometry(.7,9,9),r,9*sin(a),17+9*cos(a),-26,0,0,-a)}yum(g,b('lacivert',.4),0,5.4,4,4.4,3.6,14,1);kutu(g,b(0xffe6a8,.2,0,1.3),0,5.9,4,4.5,1.1,12);for(const q of [-1,1]){sil(g,b('demir',.4),q*6.6,8,-4,1.1,1.3,4,10,PI/2);cubuk(g,b('demir',.5),V(q*2,6,-3),V(q*6.6,8,-4),.35,5)}return g},
  avZeplinM(){return M.avZeplin(1)},
  avTanker(){const g=grup(),a=b('ak',.4),k=b('firuze',.5);tekne(g,b(0x24303a,.5),140,24,11,1.2,b(0xa63d2b,.7),.8,.9);yum(g,a,0,17,-55,20,14,14,1.2);kutu(g,b(0x1c3845,.2,.5),0,21,-54.9,20.2,2.4,14.1);sil(g,k,0,26,-59,3.4,4,10,14);sil(g,b('sari',.4),0,28,-59,3.7,3.8,2.6,14);for(const x of [-7,0,7])cubuk(g,b('celik',.4,.3),V(x,11.6,-44),V(x,11.6,48),.6,6);for(let i=0;i<5;i++){top(g,b('ak',.35),0,11,-34+i*18,8.4,6.6,8,14);halka(g,b('turuncu',.5),0,12.4,-34+i*18,8,.4,18,4)}return g},
  avAda(){const g=grup(),k=b(0xd9c08a,.9),y=b(0x5f8f3f,.85),t=b(0x7d7466,.9);torna(g,k,[[52,-4],[46,.4],[38,2.4],[0,3]],20);torna(g,y,[[39,2],[34,6],[24,12],[12,17],[0,18.5]],16);for(let i=0;i<6;i++){const a=i*1.05+.4;top(g,t,41*cos(a),1.4,41*sin(a),4.5,3.2,5,7)}
    const c=b(0x2e6b3b,.85);for(let i=0;i<15;i++){const a=i*2.4,r=9+22*((i*7)%15)/15,h=17-.35*r;sil(g,b('ceviz',.8),r*cos(a),h,r*sin(a),.5,.7,5,5);top(g,c,r*cos(a),h+5,r*sin(a),4.6,3.6,4.6,8)}sil(g,b('ak',.5),3,25,0,2.6,3.4,16,12);sil(g,b('kirmizi',.5),3,26,0,2.85,3,3.6,12);sil(g,b(0xffe08a,.2,0,2),3,34.4,0,2,2,3,10);ekle(g,new T.ConeGeometry(3,3,12),b('kirmizi',.5),3,37.4,0);for(const [x,z] of [[-14,16],[-3,20],[13,15]]){yum(g,b('krem',.7),x,12.5,z,7,6,6,.5);ekle(g,new T.ConeGeometry(5.6,4,4).rotateY(PI/4),b('kil',.7),x,17.4,z)}return g},
  avBulut(k=0){const g=grup(),m=mal(k?0xffe2d2:0xfffaf4,.95,0,'bulut');const l=k?[[0,0,34],[-34,-5,26],[33,-6,27],[-60,-10,17],[60,-11,17],[-15,14,25],[17,13,24],[-6,-4,30,22],[14,-6,27,-22]]:[[0,0,30],[-29,-6,22],[30,-6,23],[-50,-11,13],[10,14,21],[-10,-5,24,18]];for(const [x,y,r,z=0] of l)top(g,m,x,y+26,z,r,r*.74,r*.86,14);return g},
  avBulutP(){return M.avBulut(1)}
}
export const avModelleri=()=>Object.fromEntries(Object.entries(M).map(([ad,f])=>[ad,f()]))
