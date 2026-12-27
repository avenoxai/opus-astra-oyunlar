import * as T from 'three'
import {mal,tohumlu} from './bicim.js'

// Cadde tarafı +Z. Boyutlar metre, sokak duvarı 7,8 × 9,8 m.
const evler=[
  //  üst kat, sıva, taş söve, vitrin, kepenk, çatı, tente, çatı yükselişi
  [3,0xe5d6b9,0xffefd4,0x204b4a,0x587878,0x923b26,0x9b2324,1.66],
  [2,0xd79b48,0xffdfaa,0x632e21,0x33605d,0xb55a30,0x287471,1.48],
  [4,0x72a29b,0xf1e9ce,0x183740,0x9e482e,0x742d24,0xe29c35,2.24],
  [3,0xc88174,0xffe0bb,0x3d2932,0x4d4858,0x90382d,0x365a50,1.98],
  [3,0xd9c394,0xffebd1,0x49362f,0x567368,0x536568,0x983523,2.37],
  [2,0xdfa17e,0xffead1,0x214446,0x335c52,0xb1623d,0x276263,1.46],
  [4,0xe6dbc6,0xffefda,0x30404e,0x2f5657,0xb74a26,0xa63a28,1.93],
  [3,0xb1b495,0xf8e0bb,0x522b22,0x435045,0x79392e,0x36556b,1.71]
]
const yonler=[1,-1]

// Malzeme başına tek geometri. Yüzleri ayrı tutmak söve ve pervaz köşelerini keskin bırakır.
function tezgahta(){
  const tipler={
    siva:mal(0xffffff,.83,0,'tas'), ahsap:mal(0xffffff,.62,.03,'ahsap'),
    boya:mal(0xffffff,.64), kumas:mal(0xffffff,.89,0,'kumas'),
    cam:mal(0xffffff,.145,.42), pirinc:mal(0xffffff,.31,.72),
    demir:mal(0xffffff,.43,.46), isik:mal(0xffffff,.32,.09,'',1.48),
    cicek:mal(0xffffff,.72,0,'yaprak'), kiremit:mal(0xffffff,.82,0,'kiremit'),
    kursun:mal(0xffffff,.55,.36)
  }
  const tonlar=new Map(), kaplar={}
  const g=new T.Group()
  let cos=1,sin=0
  function cephe(c,s){cos=c;sin=s}
  function yuz(tip,renk,p,q,r,s){
    if(!kaplar[tip])kaplar[tip]={p:[],c:[],i:[],uv:[]}
    const k=kaplar[tip],i=k.p.length/3
    if(!tonlar.has(renk))tonlar.set(renk,new T.Color(renk))
    const c=tonlar.get(renk)
    for(const [x,y,z,carpan=1,u=0,v=0] of s?[p,q,r,s]:[p,q,r]){
      k.p.push(cos*x+sin*z,y,-sin*x+cos*z)
      k.c.push(c.r*carpan,c.g*carpan,c.b*carpan)
      if(tip==='kiremit')k.uv.push(u,v)
    }
    k.i.push(i,i+1,i+2)
    if(s)k.i.push(i,i+2,i+3)
  }
  function panel(t,c,x,y,z,w,h,alt=1,ust=alt){
    const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2
    yuz(t,c,[a,u,z,alt],[b,u,z,alt],[b,v,z,ust],[a,v,z,ust])
  }
  // Arka yüzü duvara bitişik kabartma.
  function cikinti(t,c,x,y,z,w,h,d,kapali=false){
    const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2,m=z+d
    panel(t,c,x,y,m,w,h,.91,1)
    yuz(t,c,[a,u,z],[a,u,m],[a,v,m],[a,v,z])
    yuz(t,c,[b,u,m],[b,u,z],[b,v,z],[b,v,m])
    yuz(t,c,[a,v,m],[b,v,m],[b,v,z],[a,v,z])
    yuz(t,c,[a,u,z],[b,u,z],[b,u,m],[a,u,m])
    if(kapali)yuz(t,c,[a,u,z],[a,v,z],[b,v,z],[b,u,z])
  }
  function cizgi(t,c,x,y,u,v,z,w){
    const k=.5*w/Math.hypot(u-x,v-y),a=k*(x-u),b=k*(v-y)
    yuz(t,c,[x+b,y+a,z],[u+b,v+a,z],[u-b,v-a,z],[x-b,y-a,z])
  }
  function bitir(){
    for(const [ad,k] of Object.entries(kaplar)){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(k.p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(k.c,3))
      if(k.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(k.uv,2))
      geo.setIndex(k.i)
      geo.computeVertexNormals()
      tipler[ad].vertexColors=true
      g.add(new T.Mesh(geo,tipler[ad]))
    }
    return g
  }
  return {cephe,yuz,panel,cikinti,cizgi,bitir}
}

function evYap(tur,uzak){
  const {cephe,yuz,panel,cikinti,cizgi,bitir}=tezgahta()
  const id=tur%4
  const [kat,siva,tas,dukkan,kepenk,kiremit,tente,egim]=evler[tur]
  const zemin=3.72,h=[3.16,3.16,3.16,3.16,3.025,3.296,2.984,3.312][tur],H=zemin+kat*h+.25
  const demir=0x29282a, pirinc=0xc99654, kirik=0xfff2ca
  const camlar=[0x284654,0x18232c,0x26343c,0x464d54,0x2a3c41,0x495b69]
  const rast=tohumlu(7834+id*547)
  const en=3.79,derin=4.9

  function bolme(x,y,z,w,h,tur,j){
    const acik=(j*3+id*7+tur*2)%11===0
    const t=acik?'isik':'cam', c=acik?0xe48b36:camlar[(j*7+tur*3+id)%6]
    panel(t,c,x,y,z,w,h,.51,acik?1.24:1.68)
    if(uzak)return
    if(acik){
      panel('isik',0xffd481,x,y+h*.17,z+.002,w*.28,.16)
      panel('boya',0x8d5133,x,y+h*.311,z+.003,.015,h*.26)
    } else if(tur===0){
      yuz('cam',0x69808b,[x-w*.49,y+h*.45,z+.003,.62],[x+w*.45,y+h*.45,z+.003,.78],[x-w*.49,y-h*.02,z+.003,.30])
    }
  }

  function kemer(x,y,z,w,basik,renk,ic){
    const r=w/2,k=.118,n=10
    const nokta=(i,w,d)=>[x+Math.cos(i*Math.PI/n)*(r+w),y+Math.sin(i*Math.PI/n)*(basik+w),d]
    for(let i=0;i<n;i++){
      yuz('cam',ic,[x,y,z],nokta(i,0,z),nokta(i+1,0,z))
      yuz('siva',renk,nokta(i,0,z+.016),nokta(i,k,z+.016),nokta(i+1,k,z+.016),nokta(i+1,0,z+.016))
      if(i>0&&i%2===1){
        const [a,b]=nokta(i,0,z)
        cizgi('ahsap',dukkan,x,y,a,b,z+.023,.038)
      }
    }
    yuz('siva',kirik,[x-.074,y+basik-.064,z+.033],[x+.074,y+basik-.064,z+.033],[x+.116,y+basik+.16,z+.033],[x-.116,y+basik+.16,z+.033])
  }

  function panjur(x,y,z,w,h,s){
    const a=x+s*.025,b=x+s*w
    const d=z+.016,e=z+.185
    const perde=(low,high,o,v,k)=>yuz('ahsap',kepenk,[a,low,d+o,v],[b,low,e+o,v],[b,high,e+o,k],[a,high,d+o,k])
    perde(y-h/2,y+h/2,0,1,.96)
    for(let j=0;j<8;j++){
      const u=y-h*.44+j*h*.114
      perde(u,u+h*.055,.009,.38,1.08)
    }
    for(const [xx,zz] of [[a,d],[b,e]])panel('ahsap',kepenk,xx,y,zz+.018,.042,h)
  }

  function ciceklik(x,y,z,w){
    cikinti('siva',0xae5434,x,y,z,w,.18,.185)
    cikinti('siva',0xce7844,x,y+.084,z-.006,w+.036,.04,.21)
    for(let j=0;j<8;j++){
      const a=x+w*(j/8-.44),b=y+.065,d=z+.107+Math.sin(j*5.3)*.07
      const tumur=.14+rast()*.19
      const c=[0x1d5531,0x386335,0x698737,0x667c32][j%4]
      const u=a+(rast()-.5)*.19,v=b+tumur
      yuz('cicek',c,[a-.09,b,d,.43],[a+.085,b,d,.56],[u+.057,v-.06,d+.06],[u,v,d-.04])
      if(j%2===0){
        const renk=[0xef294a,0xf5a49a,0xc32138,0xe14950][j>>1]
        yuz('cicek',renk,[u-.065,v,d+.066],[u,v-.056,d+.077],[u+.079,v,d+.056],[u+.012,v+.095,d+.049])
      }
    }
  }

  function pencere(x,y,z,w,j,k,kemerli,kanatli,fransiz){
    const h=fransiz?2.34:1.89, yay=kemerli?.356:0
    const alt=y+(fransiz?.185:.635)
    const b=alt+(h-yay)*.5,ust=alt+h-yay
    if(uzak){
      panel('siva',tas,x,b,z+.012,w+.258,h-yay+.181)
      bolme(x,b+yay*.317,z+.032,w-.063,h-yay*.333-.083,0,j+5*k)
      return
    }
    panel('siva',tas,x,b,z+.012,w+.302,h-yay+.185)
    panel('ahsap',dukkan,x,b,z+.02,w+.102,h-yay+.063)
    bolme(x,b,z+.032,w-.078,h-yay-.095,0,j+5*k)
    panel('ahsap',dukkan,x,b,z+.046,.054,h-yay)
    panel('ahsap',dukkan,x,b+(h-yay)*.178,z+.045,w,.062)
    if(kemerli)kemer(x,ust,z+.037,w,.379,tas,0x263d49)
    else{
      cikinti('siva',tas,x,ust+.107,z,w+.414,.111,.135)
      if(id===0||id===2){
        const q=ust+.166
        yuz('siva',tas,[x-w*.66,q,z+.082],[x+w*.66,q,z+.082],[x,q+.233,z+.082])
        yuz('siva',siva,[x-w*.45,q+.025,z+.09],[x+w*.45,q+.025,z+.09],[x,q+.163,z+.09])
      }
    }
    cikinti('siva',tas,x,alt-.075,z,w+.382,.134,.19)
    if(kanatli)for(const s of yonler)panjur(x+s*(w/2+.121),b,z+.022,w*.43,h-yay,s)
    else if((id+k+j)%4===1&&!fransiz)ciceklik(x,alt+.033,z+.087,w*.78)
    else if(id===3)for(const s of yonler)panel('siva',0x9f554c,x+s*(w*.5+.11),b,z+.017,.024,h-yay)
  }

  function balkon(x,y,z,w){
    const d=z+.936, yar=w/2
    if(uzak){
      cikinti('siva',tas,x,y+.063,z,w+.122,.177,.959)
      panel('demir',demir,x,y+1.044,d,w,.078)
      for(const s of yonler)panel('demir',demir,x+s*yar,y+.604,d,.081,.918)
      return
    }
    cikinti('siva',tas,x,y+.063,z,w+.122,.177,.959)
    cikinti('siva',0x9f876e,x,y-.018,z,w+.023,.069,.888)
    const adet=Math.ceil(w/.319)
    const alt=y+.153,ust=y+1.044
    for(const u of [alt+.113,ust-.118,ust])
      cikinti('demir',demir,x,u,d-.032,w,.046,.046,true)
    for(let j=0;j<=adet;j++){
      const a=x-yar+w*j/adet
      panel('demir',demir,a,(alt+ust)*.5,d,.036,ust-alt)
      if(j<adet){
        const b=a+w/adet,v=(alt+ust)/2
        cizgi('demir',demir,a,alt+.147,b,v,d,.024)
        cizgi('demir',demir,b,v,a,ust-.15,d,.024)
        cizgi('demir',demir,b,alt+.147,a,v,d+.002,.024)
        cizgi('demir',demir,a,v,b,ust-.15,d+.002,.024)
      }
    }
    for(const s of yonler){
      const a=x+yar*s
      for(const u of [alt+.114,ust])cikinti('demir',demir,a,u,z,.05,.052,.95)
      for(let j=1;j<5;j++){
        const b=z+j*.18
        yuz('demir',demir,[a,alt,b],[a,alt,b+.03],[a,ust,b+.03],[a,ust,b])
      }
      const r=a-.18*s
      yuz('siva',tas,[r,y-.046,z],[r,y-.615,z],[r,y-.132,d-.192],[r,y-.046,d-.129])
    }
    ciceklik(x-w*.23,alt+.08,d-.193,Math.min(1.2,w*.36))
  }

  function cumba(x,y,z,w,adet){
    const boy=adet*h,d=z+.782
    cikinti('siva',siva,x,y+boy/2,z,w,boy,.782)
    if(uzak){
      panel('siva',tas,x,y+.068,d+.056,w+.261,.186)
      return
    }
    for(let j=0;j<adet;j++){
      const v=y+j*h
      for(const s of yonler){
        const a=x+s*(w*.5+.009)
        yuz('cam',0x314553,[a,v+.64,z+.12],[a,v+.64,d-.11],[a,v+2.49,d-.11],[a,v+2.49,z+.12])
        panel('siva',tas,a-s*.06,v+h/2,d+.015,.114,h)
      }
      cikinti('siva',tas,x,v+.07,z-.004,w+.256,.144,.905)
    }
    for(const s of yonler){
      const a=x+s*(w*.5-.223)
      yuz('siva',tas,[a,y-.775,z],[a,y-.18,z+.69],[a,y,z+.778],[a,y,z])
    }
    cikinti('siva',tas,x,y+boy-.045,z,w+.21,.191,.922)
    yuz('demir',0x466057,[x-w*.56,y+boy+.03,d+.178],[x+w*.56,y+boy+.03,d+.178],[x+w*.55,y+boy+.363,z-.011],[x-w*.55,y+boy+.363,z-.011])
  }

  function vitrin(x,w,z,r){
    const h=2.62,y=.314+h*.5
    panel('ahsap',dukkan,x,y,z,w,h)
    const acik=(r===1||id===0)
    const salon=acik?'isik':'cam',renk=acik?0xba6427:0x243845
    panel(salon,renk,x,y,z+.022,w-.205,h-.196,.23,acik?1.13:1.84)
    const n=4
    for(let i=0;i<n;i++){
      const a=x+w*((i+.5)/n-.5)
      const ht=.255+.28*rast()
      panel('ahsap',0x532e24,a,.375+ht*.5,z+.044,w/n-.082,ht)
      panel('pirinc',pirinc,a,.392+ht,z+.047,w/n-.049,.041)
      if(i<n-1)panel('ahsap',dukkan,a+w/(n*2),y,z+.071,.054,h)
    }
    for(const u of [2.25,1.19])panel('ahsap',dukkan,x,u,z+.076,w,.083)
    for(const s of yonler)cikinti('ahsap',dukkan,x+s*w*.475,y,z,.114,h+.175,.132)
    cikinti('siva',tas,x,.265,z,w+.028,.134,.16)
  }

  function golgelik(x,w,z,n){
    const y=3.06,v=y-.424,d=z+1.197
    for(let i=0;i<n;i++){
      const a=x+w*(i/n-.5),b=x+w*((i+1)/n-.5)
      const c=i%2===0?tente:kirik
      yuz('kumas',c,[a,v,d],[b,v,d],[b,y,z],[a,y,z])
      yuz('kumas',c,[a,v-.143,d],[b,v-.143,d],[b,v,d],[a,v,d])
      yuz('kumas',c,[a,v-.143,d],[a+(b-a)*.28,v-.20,d],[b-(b-a)*.28,v-.20,d],[b,v-.143,d])
    }
    for(const s of yonler){
      const a=x+w*.5*s
      yuz('kumas',tente,[a,v,d],[a,y,z],[a,v,z])
      yuz('demir',demir,[a,v-.027,d],[a,v+.024,d],[a,y-.935,z],[a,y-.981,z])
    }
  }

  function magaza(){
    const z=derin
    const ana=id===1?2.36:id===3?-2.36:0
    for(let j=-1;j<=1;j++){
      const x=j*2.36
      if(x!==ana){
        vitrin(x,2.11,z+.042,j)
        if(id!==3)golgelik(x,2.32,z+.05,9)
      }
    }
    if(id===3)golgelik(1.18,4.59,z+.052,15)
    const x=ana
    panel('siva',tas,x,1.293,z+.021,1.953,2.575)
    panel('ahsap',dukkan,x,1.293,z+.035,1.709,2.575)
    kemer(x,2.558,z+.042,1.715,.691,tas,0x393130)
    for(const s of yonler){
      const a=x+.409*s
      panel('cam',0x273238,a,1.739,z+.052,.641,1.394,.26,1.41)
      for(const v of [.493,.807,1.019,2.025])
        panel('pirinc',pirinc,a,v,z+.068,.624,.024)
      cikinti('pirinc',pirinc,x+.137*s,1.196,z+.076,.055,.32,.058,true)
      cikinti('siva',tas,x+s*.975,1.343,z,.167,2.681,.137)
      cikinti('siva',tas,x+s*.975,2.519,z,.274,.129,.238)
      cikinti('siva',0x42312b,x+s*1.03,2.064,z,.195,.35,.244)
      cikinti('isik',0xffc87a,x+s*1.03,2.061,z+.093,.173,.268,.171)
    }
    for(let j=0;j<2;j++)cikinti('siva',tas,x,.066+.121*j,z,2.1-.124*j,.128,.475-.195*j)
    for(const j of [-3,-1,1,3])cikinti('siva',tas,1.18*j,1.77,z,.154,3.54,.084)
    cikinti('siva',tas,0,3.522,z,7.79,.196,.177)
    cikinti('siva',0xab9070,0,3.397,z,7.66,.065,.123)
  }

  function onCephe(){
    for(let j=0;j<kat;j++){
      const y=zemin+j*h
      for(let k=0;k<3;k++){
        const x=(k-1)*2.36
        const cikma=(id===1&&k===1)||(id===3&&k>0&&j<2)
        const fransiz=(id===0&&j===0)||(id===2&&j%2===1&&k===1)||(id===3&&j===2&&k===0)
        const kanatli=(id===2&&k!==1&&j!==2)||(id===1&&k!==1)||(id===3&&j===2&&k>0)||(id===0&&j===2)
        const kemerli=(id===0&&j===1)||(id===2&&j===0)
        pencere(x,y,derin+(cikma?.782:0),cikma?1.27:1.161,j,k,kemerli,kanatli,fransiz)
      }
      if(id===0&&j===0)balkon(0,y,derin,6.58)
      if(id===2&&j%2===1)balkon(0,y,derin,2.192)
      if(id===3&&j===2)balkon(-2.36,y,derin,2.04)
      if(id===1&&j===0)cumba(0,y,derin,2.185,kat)
      if(id===3&&j===0)cumba(1.18,y,derin,4.316,2)
      if(uzak)continue
      for(const s of yonler){
        const a=s*3.576
        if(id===0||id===3){
          for(let k=0;k<6;k++)cikinti('siva',tas,a,y+(k+.5)*h/6,derin,k%2===0?.546:.382,h/6-.031,.104)
        }else{
          cikinti('siva',tas,a,y+h/2,derin,.271,h,.126)
          cikinti('siva',tas,a,y+h-.145,derin,.402,.25,.183)
        }
      }
      if(j>0)cikinti('siva',tas,0,y,derin,7.615,.086,.082)
    }
    if(uzak){
      panel('ahsap',dukkan,0,1.885,derin+.01,7.448,3.31)
      const d=derin+(id===3?1.249:1.247)
      for(let j=-1;j<=1;j++){
        const x=j*2.36
        if(j===(id===1?1:id===3?-1:0)){
          panel('siva',tas,x,1.47,derin+.023,2.084,2.94)
          panel('ahsap',dukkan,x,1.398,derin+.054,1.68,2.796)
        }else{
          bolme(x,1.599,derin+.032,1.978,2.293,0,j+3)
          yuz('kumas',tente,[x-1.153,2.644,d],[x+1.153,2.644,d],[x+1.153,3.06,derin],[x-1.153,3.06,derin])
        }
      }
    }else{
      magaza()
      cikinti('siva',tas,0,H-.119,derin,7.795,.233,.238)
      for(let j=-8;j<=8;j++)cikinti('siva',tas,j*.437,H-.324,derin,.166,.196,.189)
    }
  }
  function duvar(z,w,on){
    const derz=on?3:4
    for(let j=0;j<=(uzak?0:kat);j++){
      const alt=j===0?0:zemin+(j-1)*h
      const ust=uzak||j===kat?H:j===0?zemin:alt+h
      const n=uzak?1:derz
      for(let i=0;i<n;i++)panel('siva',siva,w*((i+.5)/n-.5),(alt+ust)*.5,z,w/n,ust-alt,j===0?.715:.95,1.016)
    }
  }
  function arka(z,w,yan){
    duvar(z,w,false)
    if(uzak){
      panel('siva',tas,0,H-.119,z+.053,w,.214)
      panel('siva',tas,0,zemin-.184,z+.053,w,.19)
    }else{
      cikinti('siva',tas,0,zemin-.184,z,w,.216,.068)
      cikinti('siva',tas,0,H-.119,z,w,.21,.098)
      panel('siva',0x8f735f,0,.379,z+.01,w,.758)
    }
    for(let j=0;j<=kat;j++){
      const y=j===0?1.92:zemin+(j-.5)*h
      for(let k=0;k<3;k++){
        const x=w*(k-1)*.307
        const a=j===0?1.615:1.11,b=j===0?2.165:1.844
        bolme(x,y,z+.026,a,b,yan?1:2,j*5+k)
        if(uzak){
          if(yan)panel('siva',tas,x,y,z+.012,a+.198,b+.19)
          continue
        }
        panel('siva',tas,x,y,z+.012,a+.241,b+.237)
        panel('ahsap',dukkan,x,y,z+.017,a+.092,b+.102)
        panel('ahsap',dukkan,x,y,z+.041,.063,b)
        panel('ahsap',dukkan,x,y+.355,z+.038,a,.073)
        if(yan)cikinti('siva',tas,x,y-b*.5-.095,z,a+.223,.103,.103)
      }
    }
    if(!uzak&&yan)for(const s of yonler){
      const x=s*(w*.5-.192)
      cikinti('siva',tas,x,H*.5,z,.244,H,.058)
      cikinti('demir',0x454147,x-.224*s,H*.5,z,.063,H,.092)
    }
  }
  function cati(){
    // Yarı genişlikler, mahya kotu ve merkez. Plan daraldıkça dört eğim
    // ortak köşelerde birleşir. Sokak saçağı arka saçaktan biraz daha uzundur.
    const taban=[3.9,5.005,0,0,.11]
    const katlar=[taban,...[
      [[0,1.359,egim,-.227,.423]],
      [[2.912,0,egim,.061,-.473]],
      [[2.915,3.995,1.557,0,.11],[0,1.164,egim,0,.11]],
      [[0,4.625,egim,.626,.11]],
      [[2.878,3.913,1.982,0,.11],[1.736,2.074,egim,0,.11]],
      [],
      [[3.661,0,egim,0,.781]],
      [[1.543,2.216,egim,.702,-.108]]
    ][tur]]
    const metal=tur===4,tepe=katlar[katlar.length-1]
    const son=H+egim,gri=0x485354,bakir=0x47665f
    const yanlar=[[1,0],[0,1],[-1,0],[0,-1]]
    const rast=tohumlu(32513+tur*354)
    function bolge(j,k){
      const [a,b,h,x,z]=katlar[j],[c,s]=yanlar[k]
      return [c?a:b,(c?b:a)+s*x+c*z,H+h,c*x-s*z]
    }
    function kot(x,z){
      if(tur===5)return H+.048
      for(let j=0;j<katlar.length-1;j++){
        let p=1
        for(let k=0;k<4;k++){
          const [c,s]=yanlar[k],[,a]=bolge(j,k),[,b]=bolge(j+1,k)
          p=Math.min(p,(a-s*x-c*z)/(a-b))
        }
        if(p<1)return H+katlar[j][2]+Math.max(0,p)*(katlar[j+1][2]-katlar[j][2])
      }
      return son
    }
    // Dikişler kiremitlerde yuvarlatılmış mahya, kurşun çatıda kenet olarak görünür.
    function sirt(u,v,w,renk,k=0){
      const dx=v[0]-u[0],dz=v[2]-u[2],l=Math.hypot(dx,dz)
      const a=-dz*w/l,b=dx*w/l
      const [en,z,,x]=bolge(0,k)
      const alt=-bolge(0,(k+2)%4)[1]
      const sinir=(u,a,b)=>Math.max(a,Math.min(u,b))
      const p=(q,s)=>[sinir(q[0]+a*s,x-en,x+en),q[1]+w*(s?-.44:.676),sinir(q[2]+b*s,alt,z),s===-1?.637:1.052]
      const tip=metal?'kursun':'boya'
      for(const s of yonler)yuz(tip,renk,p(u,0),p(u,s),p(v,s),p(v,0))
    }
    function egimli(k){
      cephe(...yanlar[k])
      let metre=0
      for(let j=0;j<katlar.length-1;j++){
        const [a,z,y,x]=bolge(j,k),[b,Z,Y,X]=bolge(j+1,k)
        const l=Math.hypot(Z-z,Y-y),sira=uzak?1:metal?2:Math.max(2,Math.round(l/.312))
        const n=uzak?1:metal?4:Math.ceil((a+b)/2.127)
        const tip=metal?'kursun':'kiremit'
        const nokta=(u,f,g,h=0)=>{
          const s=x+(X-x)*u+f*(a+(b-a)*u)
          return [s,y+(Y-y)*u+h,z+(Z-z)*u,g,s,metre+l*u]
        }
        // Taşınırken çatı da sıralar halinde ayrılır. Doku saçak boyunca metre ölçeğindedir.
        for(let i=0;i<sira;i++){
          const u=i/sira,v=(i+1)/sira,du=uzak||metal?0:.019
          for(let q=0;q<n;q++){
            const p=q*2/n-1,r=(q+1)*2/n-1
            const ton=uzak?1:metal?.97+.07*rast():.914+.166*rast()
            const A=nokta(u,p,ton*.842,du),B=nokta(u,r,ton*.953,du),C=nokta(v,r,ton*1.084)
            if(!b&&i===sira-1)yuz(tip,kiremit,A,B,C)
            else yuz(tip,kiremit,A,B,C,nokta(v,p,ton*1.062))
          }
          if(du)yuz('boya',kiremit,nokta(u,-1,.417),nokta(u,1,.408),nokta(u,1,.724,du),nokta(u,-1,.783,du))
        }
        if(metal&&!uzak){
          for(let q=-6;q<=6;q++){
            const p=q*.141
            const v=(f,d)=>{const a=nokta(f,p,.889,.018);a[0]+=d*.017;return a}
            yuz('kursun',0x819290,v(0,-1),v(0,1),v(1,1),v(1,-1))
          }
        }
        // Birleşim hatları iki görünüm düzeyinde de aynı konumdadır.
        const uzun=Math.hypot(a+x-b-X,z-Z)
        const paya=Math.min(.067,.134/uzun)
        const A=nokta(paya,1,1),B=nokta(.998,1,1)
        sirt(A,B,metal?.052:.112,metal?0x7b8988:0xb45634,k)
        metre+=l
      }
      const [a,z,,x]=bolge(0,k)
      panel('kursun',gri,x,H-.008,z,2*a,.107,.462,.943)
    }
    function ortu(){
      for(let k=0;k<4;k++)egimli(k)
      cephe(1,0)
      const [a,b,,x,z]=tepe
      if(!a||!b)sirt([x-a,son,z-b],[x+a,son,z+b],.149,0xb95f36)
      else{
        const renk=metal?0x5e6e73:0x86503a
        yuz('kursun',renk,[x-a,son,z+b],[x+a,son,z+b],[x+a,son,z-b],[x-a,son,z-b])
        for(const s of yonler){
          sirt([x+s*a,son,z-b],[x+s*a,son,z+b],.066,renk)
          sirt([x-a,son,z+s*b],[x+a,son,z+s*b],.066,renk)
        }
      }
    }
    // İskeletin içinden yükselen baca gövdesi. Sıva, toprak künk ve sac şapka çeşitleri.
    function baca(x,z,yuk,w,tip){
      cephe(1,0)
      const d=w*.754,v=kot(x,z)+yuk,renk=tip===1?tas:tip===2?0x92543d:0xb2734b
      const adet=tip===0?2:tip===2?3:1
      const hh=tip===1?.348:.448
      cikinti('siva',renk,x,(v+H-.018)/2,z-d/2,w,v-H+.018,d,true)
      cikinti('siva',tas,x,v-.054,z-d/2-.081,w+.155,.146,d+.162,true)
      if(uzak){
        if(tip===1){
          cikinti('boya',0x30251b,x,v+.155,z-d*.413,w*.871,.297,d*.826,true)
          cikinti('siva',tas,x,v+hh-.066,z-d/2-.112,w+.19,.132,d+.224,true)
        }else{
          const cap=.61*w/adet
          cikinti('boya',0x874028,x,v+hh*.5,z-cap*.5,w*.851,hh,cap,true)
        }
        return
      }
      cikinti('siva',0x795340,x,v-.233,z-d/2-.03,w+.057,.084,d+.063,true)
      if(tip===1){
        cikinti('boya',0x30251b,x,v+.155,z-d*.413,w*.871,.297,d*.826,true)
        cikinti('siva',tas,x,v+hh-.066,z-d/2-.112,w+.19,.132,d+.224,true)
        return
      }
      for(let j=0;j<adet;j++){
        const c=x+w*((j+.5)/adet-.5),r=w/adet*.337
        const p=(i,h,r)=>[c+Math.sin(i*Math.PI/3)*r,v+h,z+Math.cos(i*Math.PI/3)*r]
        for(let i=0;i<6;i++){
          yuz('boya',0xb25a34,p(i,0,r),p(i+1,0,r),p(i+1,hh,r*.805),p(i,hh,r*.805))
          yuz('boya',0x3e261d,p(i,hh,r*.805),p(i+1,hh,r*.805),[c,v+hh,z])
        }
      }
    }
    // Sokağa, yan cepheye veya avluya bakan çatı odası.
    function pencere(k,x,w,tip){
      cephe(...yanlar[k])
      const [,d,y]=bolge(0,k),[,D,Y]=bolge(1,k)
      const r=w/2,of=Math.min(.57,(d-D)*.25),z=d-of
      const t=tip===0?.945:tip===1?.983:1.085
      const b=y+.86*of*(Y-y)/(d-D)-.065,u=b+t,geri=z-Math.min(2.81,(t+.438)*(d-D)/(Y-y))
      const renk=tip===0?tas:tip===2?0xdab692:0xd8d5bf
      const taban=tip===0?0x426361:tip===2?0x754730:gri
      const kapali=tip===2?(uzak?4:8):2
      panel('siva',renk,x,b+t*.5,z,w,t)
      panel('siva',renk,x,b+t*.5,geri,w,t)
      for(const s of yonler){
        const a=x+s*r
        yuz('siva',renk,[a,b,z],[a,u,z],[a,u,geri],[a,b,geri])
      }
      const p=(i,d)=>[x+(r+.123)*(2*i/kapali-1),u+.471*Math.sin(Math.PI*i/kapali),d]
      for(let i=0;i<kapali;i++){
        const q=i+1
        yuz('siva',renk,[x,u-.015,z],p(i,z),p(q,z))
        yuz('siva',renk,[x,u-.015,geri],p(q,geri),p(i,geri))
        yuz('kursun',taban,p(i,z+.115),p(q,z+.115),p(q,geri),p(i,geri))
        if(!uzak){
          const a=p(i,z+.115),c=p(q,z+.115)
          cizgi('siva',kirik,a[0],a[1],c[0],c[1],z+.124,.093)
        }
      }
      if(tip===0){
        const n=uzak?6:14
        const a=(i,h,d)=>[x+h*Math.cos(i*2*Math.PI/n),b+.594+h*Math.sin(i*2*Math.PI/n),z+d]
        for(let i=0;i<n;i++){
          if(!uzak)yuz('siva',kirik,a(i,.372,.054),a(i,.482,.086),a(i+1,.482,.086),a(i+1,.372,.054))
          yuz('cam',0x1d3543,[x,b+.594,z+.052],a(i,.372,.052),a(i+1,.372,.052))
        }
        if(!uzak){
          panel('demir',demir,x,b+.594,z+.076,.058,.742)
          panel('demir',demir,x,b+.594,z+.078,.742,.058)
        }
      }else{
        panel(tip===2?'isik':'cam',tip===2?0xb56d38:0x345568,x,b+.54,z+.027,w*.71,.707,.431,1.433)
        if(!uzak){
          panel('boya',dukkan,x,b+.541,z+.046,.067,.726)
          panel('boya',dukkan,x,b+.628,z+.051,w*.724,.063)
          cikinti('kursun',gri,x,b+.138,z,w*.936,.103,.193)
        }
      }
    }
    // Sürme kanatlı eğimli aydınlık. Demir çerçeve ve cam kiremitten ayrı katmanlardır.
    function camlik(k,x,p,w,d){
      cephe(...yanlar[k])
      const [,z,y]=bolge(0,k),[,D,Y]=bolge(1,k)
      const L=Math.hypot(z-D,Y-y),c=(z-D)/L,s=(Y-y)/L
      const v=(u,q,a,f)=>[x+u,y+s*(q+p)+a*c,z-c*(q+p)+a*s,f]
      const panel=(tip,renk,a,b,u,t,h)=>yuz(tip,renk,v(a,u,h,.62),v(b,u,h,.83),v(b,t,h,1.28),v(a,t,h,1.04))
      panel('kursun',gri,-w/2,w/2,0,d,.103)
      yuz('kursun',demir,v(-w/2,0,0),v(w/2,0,0),v(w/2,0,.103),v(-w/2,0,.103))
      const adet=uzak?1:w>1.8?4:2
      for(let j=0;j<adet;j++){
        const a=w*(j/adet-.5),b=a+w/adet
        panel('cam',j%2?0x456571:0x315266,a+.061,b-.061,.081,d-.082,.123)
      }
      if(!uzak)panel('kursun',gri,-w/2,w/2,d*.61,d*.61+.056,.145)
    }
    function anten(x,z,h){
      cephe(1,0)
      const y=kot(x,z)-.089,u=y+h
      // Yatay alıcı çubukları, bakış yönünde de okunabilen bir direk.
      cikinti('demir',gri,x,(u+y)*.5,z-.031,.064,h,.062,true)
      const a=x-.917,b=x+.962
      yuz('demir',demir,[a,u-.025,z+.264],[b,u-.025,z-.28],[b,u+.026,z-.28],[a,u+.026,z+.264])
      for(let j=0;j<5;j++){
        const q=x-.786+j*.397,p=z-(q-x)*.284,k=.277+.061*j
        yuz('demir',gri,[q-.026,u,p-k],[q+.026,u,p-k],[q+.026,u,p+k],[q-.026,u,p+k])
      }
      if(!uzak)for(const s of yonler)cizgi('demir',demir,x,u-.478,x+.535*s,y,z,.022)
    }
    // Bakıra çalan çinko kaplı sekizgen seyir odası ve ince tepelik.
    function fener(){
      cephe(1,0)
      const [,,,x,z]=tepe,n=8
      const p=(i,r,h)=>[x+r*Math.sin(Math.PI*i/4),son+h,z+r*Math.cos(Math.PI*i/4)]
      for(let j=0;j<n;j++){
        const k=j+1
        yuz('siva',tas,p(j,1.206,-.107),p(k,1.206,-.107),p(k,1.206,1.167),p(j,1.206,1.167))
        yuz('cam',0x2b4953,p(j+.084,1.231,.234),p(k-.084,1.231,.234),p(k-.084,1.231,1.012),p(j+.084,1.231,1.012))
        yuz('kursun',gri,p(j,1.204,1.159),p(k,1.204,1.159),p(k,1.444,1.221),p(j,1.444,1.221))
        yuz('kursun',bakir,p(j,1.444,1.221),p(k,1.444,1.221),p(k,.538,1.841),p(j,.538,1.841))
        yuz('kursun',bakir,p(j,.538,1.841),p(k,.538,1.841),[x,son+2.582,z])
      }
      cikinti('pirinc',pirinc,x,son+2.748,z-.05,.088,.772,.1,true)
    }
    // İç tarafta alçak ahşap sundurma, sokak tarafında saksılı küçük teras.
    function teras(){
      for(let k=0;k<4;k++){
        cephe(...yanlar[k])
        const [a,z,,x]=bolge(0,k),v=H+.543
        panel('siva',tas,x,H+.236,z,2*a,.592,.744,1)
        panel('siva',0xbf9167,x,H+.236,z-.19,2*a,.592)
        yuz('siva',kirik,[x-a,v,z],[x+a,v,z],[x+a-.192,v,z-.192],[x-a+.192,v,z-.192])
      }
      cephe(1,0)
      const y=H+.048
      for(let i=0;i<4;i++){
        const a=i*2.494-4.887
        yuz('boya',0xb8845e,[-3.812,y,a+2.494],[3.812,y,a+2.494],[3.812,y,a],[-3.812,y,a])
      }
      cikinti('siva',siva,0,y+.891,-4.516,6.263,1.782,3.145,true)
      panel('cam',0x1d313c,.765,y+.869,-1.312,1.693,1.704,.46,1.216)
      yuz('kiremit',kiremit,[-3.409,y+1.731,-1.043,.86,-3.409,0],[3.409,y+1.731,-1.043,.86,3.409,0],
        [3.409,y+2.414,-4.719,1.121,3.409,3.738],[-3.409,y+2.414,-4.719,1.121,-3.409,3.738])
      for(const s of yonler){
        const x=s*3.103
        yuz('siva',tas,[x,y+1.738,-1.149],[x,y+1.738,-4.511],[x,y+2.382,-4.511])
      }
      for(const x of [-2.883,.242])for(const z of [.341,3.825]){
        if(uzak)panel('ahsap',dukkan,x,y+1.154,z,.121,2.307)
        else cikinti('ahsap',dukkan,x,y+1.154,z,.122,2.307,.121,true)
      }
      for(let j=0;j<7;j++){
        const x=-3.031+j*.489
        yuz('kumas',j%2?0xd7874d:kirik,[x,y+2.176,4.055],[x+.493,y+2.176,4.055],
          [x+.493,y+2.434,.173],[x,y+2.434,.173])
      }
      for(let j=0;j<3;j++){
        const x=2.784-j*.839
        if(uzak)cikinti('cicek',0x526535,x,y+.717,3.647,.712,.716,.733,true)
        else{
          cikinti('siva',0xa14421,x,y+.215,3.665,.532,.429,.569,true)
          for(let i=0;i<12;i++){
            const a=i*Math.PI/6,u=x+.515*Math.cos(a),v=3.973+.521*Math.sin(a)
            const h=y+.98+.24*rast()
            yuz('cicek',i%3?0x345f2f:0x728039,[x-.162,y+.384,3.962],[x+.174,y+.384,3.955],[u+.238,h-.141,v],[u-.101,h,v+.094])
            if(i%2===1)yuz('cicek',0xcd3a62,[u-.093,h,v],[u+.077,h-.119,v],[u+.17,h,v],[u+.032,h+.088,v])
          }
        }
      }
    }
    if(tur===5){teras();baca(2.25,-3.158,2.984,.672,1);return}
    ortu()
    if(tur===0){
      pencere(0,0,2.115,0)
      camlik(1,.659,1.312,1.872,1.562)
      camlik(3,-1.081,1.08,1.43,1.475)
      baca(-1.611,1.718,1.638,.842,0)
    }else if(tur===1){
      camlik(0,-1.242,1.58,2.327,1.484)
      baca(2.177,-2.628,1.472,.703,1)
      baca(-2.631,1.106,1.286,.605,0)
      anten(.379,-.712,2.395)
    }else if(tur===2){
      pencere(0,0,1.946,2)
      for(const k of [1,3])for(const s of yonler)pencere(k,s*1.775,1.442,1)
      baca(1.933,-2.258,1.422,.934,2)
    }else if(tur===3){
      for(const k of [1,3]){
        pencere(k,.015,2.235,0)
        camlik(k,-2.336,1.196,1.346,1.274)
      }
      baca(-1.637,-2.593,1.516,.685,1)
      baca(2.456,2.628,1.21,.682,0)
    }else if(tur===4){
      for(const s of yonler)pencere(0,s*1.721,1.123,1)
      for(const k of [1,3])pencere(k,-.509,1.916,2)
      baca(1.817,-1.86,1.337,.994,2)
      baca(-1.742,1.686,1.205,.674,1)
    }else if(tur===6){
      camlik(0,.229,1.516,3.133,2.299)
      camlik(2,-.264,1.618,2.235,1.578)
      baca(-2.738,-.916,1.463,.956,2)
      anten(2.118,.532,2.173)
    }else{
      fener()
      camlik(3,.658,1.114,1.635,1.429)
      baca(-1.77,-2.852,1.378,.685,0)
    }
  }
  function doseme(){
    // Yıkım esnasında açılan döşemeler, kat araları ve mahya altı.
    for(let j=0;j<=kat;j++){
      const y=j===kat?H-.022:zemin+j*h-.044
      const n=j===kat?3:2
      for(let k=0;k<n;k++)for(let i=0;i<n;i++){
        const a=en*(k*2/n-1),b=a+en*2/n
        const z=-4.786+i*9.68/n,d=z+9.68/n
        yuz('ahsap',j===kat?0x5b3928:0x8e6249,[a,y,d],[b,y,d],[b,y,z],[a,y,z])
      }
    }
    for(let k=0;k<4;k++)for(let j=0;j<4;j++){
      const a=-3.9+k*1.95,b=a+1.95,m=-4.895+j*2.5025,n=m+2.5025
      yuz('siva',tas,[a,H,m],[b,H,m],[b,H,n],[a,H,n])
    }
  }
  duvar(derin,en*2,true)
  onCephe()
  if(!uzak)doseme()
  for(const s of yonler){cephe(0,s);arka(en,derin*2,true)}
  cephe(-1,0)
  arka(derin-.105,en*2,false)
  cati()
  return bitir()
}
export function sokakEvleri(){
  const varliklar={}
  for(let i=0;i<evler.length;i++){
    varliklar['ev'+i]=evYap(i,false)
    varliklar['ev'+i+'uzak']=evYap(i,true)
  }
  return varliklar
}
