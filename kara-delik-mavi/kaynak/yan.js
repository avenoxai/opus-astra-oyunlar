import * as T from 'three'
import {mal,ekle,grup,kutu,sil,cubuk,boru,top,tohumlu,PI,TAU} from './bicim.js'

function yanEv(t){
  const r=tohumlu(t*219+3851)
  const g=grup()
  const kat=2+t%4,h=kat*3.07,X=4.19,Z=5.185
  const siva=[0xe1bc8d,0xd49a48,0x7ca8a4,0xd3bb9b,0xbb7468,0xf3deb4,0x996755,0xceb079][t]
  const ortu=[0xa53d25,0x7b2921,0x933728,0x766859,0xaa4a2e,0x812722,0x9c3925,0x54616a][t]
  const boya=[0x2b635d,0x334642,0x263b4a,0x5e382b,0x374154,0x3c6863,0x422e2b,0x453637][t]
  const mermer=t%3===1?0xf6e2bb:0xe9d5b5,tas=0xaf967b,demir=0x24292d
  const camlar=[0x172632,0x324452,0x384445,0x162a39,0x294359,0x5b6364]
  const tip={duvar:mal(0xffffff,.851),metal:mal(0xffffff,.421,.46),cam:mal(0xffffff,.235,.36),
    isik:mal(0xffffff,.37,.05,'',.47),kiremit:mal(0xffffff,.813,0,'kiremit')}
  const kap={},ton=new Map(),iki=[-1,1]
  const cikmali=t===1||t===2||t===4||t===6
  const yan=cikmali?3.938:4.083,on=cikmali?4.742:5.052
  let c=1,s=0
  function yon(j){c=[1,0,-1,0][j];s=[0,1,0,-1][j]}
  // +Z girişi ve iki uzun yan cephe aynı yerel eksenden işlenir.
  function yuz(ad,renk,p,q,u,v){
    const b=kap[ad]??(kap[ad]={p:[],i:[],c:[],uv:[]}),i=b.p.length/3
    if(!ton.has(renk))ton.set(renk,new T.Color(renk))
    const k=ton.get(renk)
    for(const [x,y,z,l=1,a=0,d=0] of v?[p,q,u,v]:[p,q,u]){
      b.p.push(c*x+s*z,y,-s*x+c*z)
      b.c.push(k.r*l,k.g*l,k.b*l)
      b.uv.push(a,d)
    }
    b.i.push(i,i+1,i+2)
    if(v)b.i.push(i,i+2,i+3)
  }
  function pano(ad,renk,x,y,z,w,h,k=1,l=1){
    const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2
    yuz(ad,renk,[a,u,z,k],[b,u,z,k],[b,v,z,l],[a,v,z,l])
  }
  function blok(ad,renk,x,y,z,w,h,d,arka=true){
    const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2,m=z-d/2,n=z+d/2
    pano(ad,renk,x,y,n,w,h,.682,1)
    if(arka)yuz(ad,renk,[a,u,m,.68],[a,v,m],[b,v,m],[b,u,m,.68])
    yuz(ad,renk,[a,u,m,.63],[a,u,n,.63],[a,v,n],[a,v,m])
    yuz(ad,renk,[b,u,n,.63],[b,u,m,.63],[b,v,m],[b,v,n])
    yuz(ad,renk,[a,v,n],[b,v,n],[b,v,m],[a,v,m])
  }
  function pencere(x,y,z,w,b,j,i,k){
    const vitrin=j===0
    const acik=!vitrin&&r()>.926
    const cam=acik?0xdf9652:camlar[Math.floor(r()*camlar.length)]
    const esik=y-b*.5,ust=y+b*.5
    const m=acik?'isik':'cam'
    // Taş söve, koyu iç pervaz ve üst katların çift kanadı.
    pano('duvar',vitrin?boya:mermer,x,y,z+.015,w+.206,b+.221,1.15,.662)
    if(vitrin||k===2){
      pano(m,cam,x,y,z+.031,w,b,.36,1.61)
      if(k!==2)pano('metal',boya,x,y+.3,z+.044,w,.094)
    }else{
      for(const q of iki)pano(m,cam,x+q*w*.264,y,z+.031,w*.466,b,.349,1.61+.45*r())
      if(j===kat-1||t===0||t===4)pano('metal',boya,x,y+b*.195,z+.042,w,.063)
    }
    if(k===2)return
    if(j===kat-1){
      const p=ust+.105
      if((t+i)%3!==1)yuz('duvar',mermer,[x-w*.719,p,z+.043],[x+w*.719,p,z+.043],[x,p+.293,z+.047])
      else pano('duvar',mermer,x,p+.054,z+.046,w+.427,.139)
    }
    if(!vitrin&&j===1){
      pano('metal',demir,x,esik+.42,z+.058,w+.117,.067)
      if(k===0||t%2===0){
        pano('duvar',tas,x,esik-.124,z+.051,w+.425,.156)
        for(const q of iki)pano('metal',demir,x+q*w*.396,esik+.219,z+.056,.046,.445)
      }
    }else if(!vitrin&&t%3===1&&(j+i)%3===1){
      for(const q of iki)pano('duvar',boya,x+q*(w*.5+.28),y,z+.034,.325,b,.5,1.13)
    }
  }
  function cephe(k){
    yon(k)
    const en=k%2?on:yan,d=k%2?yan:on,n=k%2?4:3
    const pay=en*1.842/n, cumbali=cikmali&&k!==2
    const payanda=k%2?pay*1.81:pay*.844
    const cikinti=k%2?.167:.349
    const z=d+cikinti,zemin=3.286
    const ghat=j=>j===0?0:zemin+(j-1)*(h-zemin)/(kat-1)
    for(let j=0;j<kat;j++){
      const a=ghat(j),b=ghat(j+1)
      // Ayrı duvar dilimleri ve taş silmeler her katın kırılma yerini belirginleştirir.
      for(const q of iki)pano('duvar',j===0?tas:siva,q*en/2,(a+b)/2,d,en,b-a,j===0?.572:1.05,j===kat-1?.692:.863)
      if(j>0)pano('duvar',mermer,0,a,d+.022,2*en,.139,.629,1.15)
      if(j>0&&cumbali){
        blok('duvar',siva,0,(a+b)/2,d+cikinti/2,payanda,b-a,cikinti,false)
        pano('duvar',mermer,0,a+.047,z+.018,payanda+.134,.192)
      }
      for(let i=0;i<n;i++){
        const x=pay*(i-(n-1)/2),a0=j===0?.227:a+.604
        const u=j===0?2.357:(b-a)*(.596+.049*((t+k)%3))
        const w=j===0?pay*.728:pay*(.459+.034*((t+k)%3))
        if(k===0&&j===0&&i===1){
          pano('duvar',mermer,x,1.376,d+.032,1.674,2.752)
          pano('duvar',boya,x,1.243,d+.052,1.398,2.486,.53,1.057)
          yuz('duvar',mermer,[-.933,2.746,d+.046],[.933,2.746,d+.046],[.484,3.046,d+.046],[-.484,3.046,d+.046])
        }else pencere(x,a0+u/2,j&&cumbali&&Math.abs(x)<payanda/2?z:d,w,u,j,i,k)
      }
    }
    if(cumbali)for(const q of iki){
      const x=q*(payanda/2-.176)
      yuz('duvar',tas,[x,zemin-.578,d],[x,zemin,z],[x,zemin,d])
    }
    for(const q of iki)pano('duvar',mermer,q*(en-.116),h/2,d+.029,.231,h,.602,1.04)
    if(k!==2){
      pano('metal',boya,0,2.833,d+.057,2*en-.413,.259)
      if(k%2&&kat<=3){
        for(let j=0;j<11;j++){
          const a=-en+.32+(en*2-.64)*j/11,b=a+(2*en-.64)/11
          const v=X
          yuz('duvar',j%2?mermer:boya,[a,2.663,v],[b,2.663,v],[b,3.004,d],[a,3.004,d])
        }
      }
    }
    const a=k%2?Z:X,b=k%2?X:Z
    pano('duvar',mermer,0,h,b,2*a,.267,.584,1.133)
    yuz('duvar',tas,[-a,h-.133,b],[a,h-.133,b],[en,h-.133,d],[-en,h-.133,d])
  }
  for(let k=0;k<4;k++)cephe(k)
  yon(0)
  const taban=h+.1335
  function baca(x,z,tepe,w){
    const yuk=tepe-h+.076
    blok('duvar',t%3===0?0x976348:0xc39974,x,tepe-yuk*.5,z,w,yuk,w*.864)
    blok('duvar',0xe7cfab,x,tepe+.079,z,w+.179,.165,w*.864+.168)
    if(t%3!==1)blok('duvar',0x783e2d,x,tepe+.31,z,w*.476,.338,w*.411)
  }
  function cati(){
    const yuk=[2.044,1.703,2.391,0,1.844,2.768,1.962,2.138][t]
    const kirik=t===5||t===7,metal=t===7
    const n=kirik?6:5
    const a=[0,1.229,0,0,.257,1.069,0,1.614][t]
    const b=[1.285,.217,4.895,0,1.85,2.064,2.863,2.077][t]
    for(let k=0;k<4;k++){
      yon(k)
      const gen=k%2?Z:X,der=k%2?X:Z
      const tepe=k%2?b:a,son=k%2?a:b
      const dis=metal?'metal':'kiremit'
      // Üçgenler sıralara ayrılır. Doku eksenleri saçak ve eğim boyunca metre cinsinden.
      function p(i,q,f){
        const u=i/n,v=kirik&&u<.5?1.49*u:kirik?.745+(u-.5)*.51:u
        const x=q*(gen+(tepe-gen)*u),d=der+(son-der)*u
        return [x,taban+yuk*v,d,f,x,Math.hypot(der-d,yuk*v)]
      }
      for(let i=0;i<n;i++){
        const f=.864+.257*r()
        const u=p(i,-1,f*.781),v=p(i,1,f*.814),w=p(i+1,1,f*1.074)
        if(tepe===0&&i===n-1)yuz(dis,ortu,u,v,w)
        else yuz(dis,ortu,u,v,w,p(i+1,-1,f))
      }
      if(metal)for(let i=-1;i<=1;i++){
        const q=i*.496,fa=p(0,q),fb=p(3,q),fc=p(6,q)
        function kaburga(u,v){
          const nokta=(p,s)=>[p[0]+s*.03,p[1]+.022,Math.min(der,p[2]+.014)]
          yuz('metal',0x9aa3a1,nokta(u,-1),nokta(u,1),nokta(v,1),nokta(v,-1))
        }
        kaburga(fa,fb);kaburga(fb,fc)
      }
      if((k%2===1||k===0&&t===0)&&t!==7){
        const x=k===1?-1.446:k===3?1.19:0
        const d=der-.687,y=taban+.299,u=y+(kirik?1.739:1.11)
        pano('metal',0x525a5c,x,(y+u)*.5,d,1.473,u-y)
        pano('cam',0x182631,x,(y+u)*.5,d+.028,.83,(u-y)*.75,.56,1.39)
        yuz('duvar',mermer,[x-.739,u,d],[x+.739,u,d],[x,u+.469,d])
        for(const q of iki){
          const a=x+q*.736
          yuz('metal',0x343d42,[a,y,d],[a,u,d],[a,u,d-1.711])
          yuz('metal',0x46565d,[x,u+.497,d+.124],[a+.146*q,u,d+.124],[a+.146*q,u,d-1.693],[x,u+.497,d-1.693])
        }
      }
    }
    yon(0)
    if(a&&b)for(const q of iki){
      const v=Math.max(0,b*q),u=Math.min(0,b*q)
      yuz(metal?'metal':'kiremit',ortu,[-a,taban+yuk,v,.88,-a,v],
        [a,taban+yuk,v,1,a,v],[a,taban+yuk,u,.961,a,u],[-a,taban+yuk,u,.972,-a,u])
    }
    const x=(t%2?-1:1)*(1.88+r()*.606)
    const z=(t%3===0?1:-1)*(1.68+r()*.654)
    baca(x,z,taban+yuk*(kirik?1.157:.908),.648)
    if(t===1||t===2||t===5)baca(-x*.884,-z,taban+yuk*.987,.551)
  }
  function teras(){
    const y=taban+.519
    for(let k=0;k<4;k++){
      yon(k)
      const a=k%2?Z:X,b=k%2?X:Z
      pano('duvar',siva,0,y-.251,b,2*a,.537,.69,1.039)
      pano('duvar',tas,0,y-.254,b-.135,2*a,.532,.716,.91)
      yuz('duvar',mermer,[-a,y,b],[a,y,b],[a-.132,y,b-.135],[-a+.132,y,b-.135])
    }
    yon(0)
    for(let i=0;i<4;i++){
      const a=Z*(i/2-1),b=a+Z*.5
      yuz('duvar',0xb0a18b,[-X,taban,b],[X,taban,b],[X,taban,a],[-X,taban,a])
    }
    blok('duvar',mermer,-1.09,taban+.842,-1.763,3.965,1.68,4.075)
    blok('metal',0x766862,-1.09,taban+1.725,-1.763,4.309,.178,4.332)
    pano('cam',demir,-1.87,taban+.82,.309,1.053,1.64)
    baca(2.67,-2.917,taban+1.764,.667)
  }
  if(t===3)teras()
  else cati()
  for(const [ad,b] of Object.entries(kap)){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    geo.setIndex(b.i)
    geo.computeVertexNormals()
    tip[ad].vertexColors=true
    ekle(g,geo,tip[ad])
  }
  return g
}
function fenerliHat(){
  const g=grup(),kablo=mal(0x322c23,.7,.58)
  const bolum=18
  const lamba=mal(0xffce69,.22,.04,'',5.3)
  for(let i=0;i<bolum;i++){
    const p=j=>new T.Vector3((j-bolum/2)*.72,6.4-1.16*Math.sin(j*PI/bolum),0)
    const a=p(i),b=p(i+1)
    cubuk(g,kablo,a,b,.012,4)
    sil(g,kablo,a.x,a.y-.08,0,.021,.05,.15,5)
    top(g,lamba,a.x,a.y-.2,0,.072,.082,.072,6)
  }
  return g
}
function panjur(){
  const g=grup(),cerceve=mal(0x31595a,.49,.36),tahta=mal(0x93674a,.68,0,'ahsap')
  const toprak=mal(0x7e4936,.73,0,'tas')
  for(const s of [-1,1])kutu(g,cerceve,s*1.39,.39,0,.066,.78,.075)
  kutu(g,cerceve,0,.78,0,2.85,.061,.084)
  for(let i=0;i<4;i++)kutu(g,tahta,0,.114+i*.104,0,2.76,.094,.09)
  for(let i=0;i<4;i++)sil(g,toprak,-1.02+i*.68,.57,0,.18,.11,.23,7)
  return g
}
export function yanalKur(motor,kur){
  const {koy}=kur
  const ras=tohumlu(2031)
  for(let i=0;i<8;i++)motor.ekle('yan'+i,yanEv(i))
  motor.ekle('hat',fenerliHat())
  motor.ekle('ciceklik',panjur())
  for(let z=-18;z>=-50;z-=14)koy('hat',0,0,z,11,5.3,.46,'celik',{cek:.23,sure:1.17})
  for(const h of [-1,1]){
    for(let i=0;i<4;i++)koy('ciceklik',h*5.96,0,-4.25+i*2.9,2.32,1.23,.72,'ahsap',{a:PI/2})
    for(let u=0;u<11;u++){
      const x=h*(22.3+u*11.05+Math.floor(u/2)*5.42),a=u%2?h*PI/2:-h*PI/2
      const sinir=10+ras()*4
      for(let j=0;j<14;j++){
        const z=sinir-j*8.47-(j>=8?7:0)-(j>=13?4:0)
        if(j===4&&u%2)continue
        const tip=Math.floor(ras()*8)
        const sy=.74+ras()*.42
        const ad='yan'+tip
        koy(ad,x,0,z,11,7.41,2.61,'tas',{kat:true,a,sy,cek:.16,sure:1.27,tur:'sokak',yan:true})
      }
    }
  }
  for(let j=0;j<7;j++){
    for(const h of [-1,1]){
      koy('agacAz',h*5.5,0,-63-5.98*j,5,2.3,1.34,'yesil',{s:1.14,cek:.14})
      koy('bankAz',h*3.85,0,-65-5.98*j,1.56,.7,.64,'ahsap',{a:-h*PI/2})
      if(j>1)koy('yan'+Math.floor(ras()*8),h*12.,0,-58-8.64*j,12,6.74,4.45,'tas',{kat:true,a:-h*PI/2,cek:.18,sure:1.47})
    }
  }
}
