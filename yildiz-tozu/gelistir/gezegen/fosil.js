// Kapıların iki yanındaki tebeşir izleri yörüngedeki iki koyu taşın
// üstünde belirir. Çizginin konumu, yüksekliği ve ışığı taşla birlikte döner.
import * as THREE from 'three';
import { ISIK } from './halka.js';

const N=25;
const kis=x=>Math.max(0,Math.min(1,x));
const kar=(a,b,t)=>a+(b-a)*t;
const yum=(a,b,x)=>{const t=kis((x-a)/(b-a));return t*t*(3.-2.*t)};

// Nokta sayısı fare hızına bağlı. Eşit aralıklarla örnekleyerek iki uzun
// çizginin yönünü ve gerçek kıvrımlarını küçük bir yüzeye sığdır.
function cizgiler(izler,oran) {
  const yollar=[];
  for(const iz of izler){
    if(!iz?.length)continue;
    let sol=1,sag=0,ust=1,alt=0,L=0;
    const p=[];
    for(const v of iz){
      if(!Number.isFinite(v?.[0])||!Number.isFinite(v?.[1]))continue;
      const x=kis(v[0]),y=kis(v[1]),son=p[p.length-1];
      if(son){
        const d=Math.hypot((x-son.x)*oran,y-son.y);
        if(d<1e-6)continue;
        L+=d;
      }
      sol=Math.min(sol,x);sag=Math.max(sag,x);
      ust=Math.min(ust,y);alt=Math.max(alt,y);
      p.push({x,y,L});
    }
    if(L<.008)continue;
    const x0=.5*(sol+sag),y0=.5*(ust+alt);
    const boy=1./Math.max((sag-sol)*oran/1.33,(alt-ust)/.761);
    let j=1;
    const yol=[];
    for(let i=0;i<N;i++){
      const d=i*L/(N-1);
      while(j<p.length-1&&p[j].L<d)j++;
      const a=p[j-1],b=p[j],k=kis((d-a.L)/(b.L-a.L));
      yol.push(new THREE.Vector2((kar(a.x,b.x,k)-x0)*oran*boy,(y0-kar(a.y,b.y,k))*boy-.042));
    }
    yollar.push({sira:yollar.length,L,yol});
  }
  return yollar.sort((a,b)=>b.L-a.L).slice(0,2).sort((a,b)=>a.sira-b.sira);
}

const VS=/* glsl */`
uniform float tur,perde;
uniform highp sampler2D uTas,uN;
out vec3 yer,wp,nn;
float yuz(float r,vec3 q,vec3 yon,float h){
  return min(r,h/max(.001,dot(q,normalize(yon))));
}
void main(){
  if(perde<.0001){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 q=position;
  vec2 uv=q.xy*.34+q.z*vec2(.14,-.28)+vec2(.64,.78)*tur;
  vec4 t=textureLod(uTas,uv,1.7),a=textureLod(uN,uv*.34+.81,2.);
  float s=tur*2.-1.;
  float r=.99+.12*(a.r-.5)+.048*cos(dot(q,vec3(3.49,-6.2,1.6))+tur*4.);
  // Çarpışmayla kopmuş düz yüzey ve çevresindeki daha iri kırıklar.
  r=yuz(r,q,vec3(-.063*s,.041,1.),.645);
  r=yuz(r,q,vec3(-.83,.42,.51),.812-.033*s);
  r=yuz(r,q,vec3(.47,.94,.33),.78+.046*s);
  r=yuz(r,q,vec3(.46*s,-.83,.32),.817);
  r=yuz(r,q,vec3(-.35*s,-.96,-.08),.765+.021*s);
  r=yuz(r,q,vec3(.981,.044*s,-.218),.817);
  r+=.157*(t.r-.5)+.026*(a.b-.5);
  vec3 boy=vec3(1.205,.967,.86);
  yer=q*r*boy;
  wp=(modelMatrix*vec4(yer,1.)).xyz;
  nn=normalize(mat3(modelMatrix)*(q/boy));
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`;

const FS=/* glsl */`
precision highp float;
precision highp int;
uniform highp sampler2D uTas;
uniform vec2 cizgi[${N}];
uniform float tur,perde,isil,olcek;
in vec3 yer,wp,nn;
out vec4 o;
${ISIK}
vec2 parca(vec2 p,vec2 a,vec2 b){
  vec2 v=b-a,h=p-a;
  float s=clamp(dot(v,h)/max(1e-8,dot(v,v)),0.,1.);
  h-=s*v;
  return vec2(dot(h,h),s);
}
vec2 iz(vec2 p){
  vec2 en=vec2(24.,0.);
  for(int i=1;i<${N};i++){
    vec2 e=parca(p,cizgi[i-1],cizgi[i]);
    if(e.x<en.x)en=vec2(e.x,(float(i-1)+e.y)/${(N-1).toFixed(1)});
  }
  return vec2(sqrt(en.x),en.y);
}
float yildiz(vec2 p){
  // Beş kollu, oyundaki yıldızın tebeşirle çizilmiş dış kenarı.
  float a=mod(atan(p.x,p.y+.0000001)+PI*.2,TAU*.2)-PI*.2;
  vec2 q=length(p)*vec2(sin(abs(a)),cos(a));
  return sqrt(parca(q,vec2(0.,.12),vec2(.0306,.0421)).x);
}
void main(){
  vec3 v=normalize(cameraPosition-wp);
  vec3 gx=dFdx(wp),gy=dFdy(wp);
  vec3 n=normalize(cross(gx,gy));
  if(dot(n,v)<0.)n=-n;
  n=normalize(mix(n,normalize(nn),.27));
  vec3 q=yer*.73+tur*vec3(.34,-.74,.423);
  vec3 d=abs(normalize(yer));
  d=d*d*d;
  d=d/max(.0001,d.x+d.y+d.z);
  vec4 m=texture(uTas,q.xy)*d.z+texture(uTas,q.yz)*d.x+texture(uTas,q.zx)*d.y;
  vec4 ufak=texture(uTas,(q.xy+q.z*vec2(.47,.61))*2.37+.352);
  vec4 p=texture(uN,vec2(q.x-.66*q.z,q.y+.73*q.z)*2.46);
  vec4 kaba=texture(uN,vec2(q.y,q.x)+q.z*.34);
  vec2 k=yer.xy;
  vec2 izYeri=k+.009*(p.ba-.5)+.005*(m.rg-.5);
  vec2 guc=iz(izYeri);
  vec2 odak=cizgi[14];
  float simge=yildiz(izYeri-odak);
  float on=smoothstep(.27,.494,yer.z);
  float en=clamp(.67*length(fwidth(k)),.00092,.022);
  float dYol=min(guc.x,simge);
  float izYarigi=on*exp(-61.*dYol);
  float yuk=m.r+.21*ufak.r+.15*p.b-.102*izYarigi;
  vec3 egim=normalize(gx)*dFdx(yuk)+normalize(gy)*dFdy(yuk);
  n=normalize(n-clamp(egim*(olcek*.037),vec3(-.58),vec3(.58)));
  float g=golge(wp);
  float a=max(.0,dot(n,uGun));
  float kenar=pow(max(0.,1.-dot(v,n)),3.);
  float par=pow(max(0.,dot(n,normalize(v+uGun))),19.);
  float tas=.53*m.g+.25*ufak.g+.31*kaba.r;
  float damar=smoothstep(.46,.84,m.a*.84+.63*ufak.a);
  vec3 al=mix(vec3(.096,.133,.149),vec3(.264,.198,.136),tur*.59+.41*kaba.r);
  al=mix(al,vec3(.36,.40,.426),damar);
  vec3 isi=vec3(1.17,.991,.76)*g;
  vec3 renk=al*tas*(vec3(.104,.16,.226)+isi*1.68*a);
  renk+=vec3(.041,.106,.132)*pow(max(.0,dot(n,normalize(-wp))),2.)*tas;
  renk+=vec3(.15,.153,.161)*kenar+isi*par*(.12+.46*m.a);
  renk*=.28+.72*m.b;
  // Tebeşir damarı kayaya kazınmış. Işık, çizginin çizildiği yönde ilerler.
  float oz=.011+.009*p.a;
  float hat=1.-smoothstep(max(0.,oz-en),oz+en,guc.x);
  float yildizIzi=1.-smoothstep(max(.0,.0091-en),.0116+en,simge);
  float tane=.48+.75*ufak.b+.42*(p.a-.5);
  float uc=1.-smoothstep(isil-.06,isil+.035,guc.y);
  float zirve=exp(-68.*abs(guc.y-isil));
  float dog=smoothstep(.35,.65,isil);
  float nefes=exp(-18.*abs(isil-.71));
  float parca=on*(.37+.63*smoothstep(.1,.7,dot(v,n)));
  hat*=mix(1.,smoothstep(.046,.087,length(k-odak)),dog);
  float akcik=max(hat*(.16+uc),yildizIzi*(.31+dog));
  vec3 altin=vec3(1.,.57,.16),turkuaz=vec3(.12,.81,1.);
  vec3 isik=mix(turkuaz,altin,smoothstep(.21,.85,mix(1.-guc.y,guc.y,tur)));
  renk*=1.-.78*izYarigi;
  vec3 cekirdek=mix(isik,vec3(1.,.925,.723),.62);
  renk+=parca*cekirdek*akcik*tane*(1.64+zirve*1.7+nefes);
  renk+=parca*isik*exp(-24.*dYol)*(.04+.42*uc+.73*zirve);
  vec2 vY=abs(k-odak);
  float oY=length(vY);
  float kol=exp(-min(vY.x,vY.y)*71.-oY*10.);
  renk+=parca*altin*(.27*dog+nefes*1.67)*(exp(-oY*17.)+kol);
  o=vec4(gorunur(renk),uAlfa*perde);
}
`;

export function fosilKur(sahne,u){
  const geo=new THREE.IcosahedronGeometry(1,27);
  const kayalar=[0,1].map(i=>{
    const U={...u,tur:{value:i},perde:{value:0},isil:{value:0},olcek:{value:100},
      cizgi:{value:Array.from({length:N},()=>new THREE.Vector2())}};
    const mat=new THREE.ShaderMaterial({
      uniforms:U,glslVersion:THREE.GLSL3,transparent:true,depthWrite:true,
      vertexShader:VS,fragmentShader:FS
    });
    const kaya=new THREE.Mesh(geo,mat);
    kaya.frustumCulled=false;
    // Taş uzakta henüz saydamken derinliği halkanın ışığını kesmesin.
    // Diğer kayalar önce, bu ikisi halkadan sonra, ince tanelerden önce.
    kaya.renderOrder=3.5;
    sahne.add(kaya);
    return kaya;
  });
  let onceki,ilk=true,oran0=-1,yollar=[];
  return (s,t,oran,kam,izler)=>{
    if(s<.405){onceki=null;yollar.length=0;}
    else if(onceki!==izler||oran!==oran0){
      yollar=izler?.length?cizgiler(izler,oran):[];
      onceki=izler;oran0=oran;
    }
    const dar=1.-yum(.46,1.73,oran);
    for(let i=0;i<2;i++){
      const o=kayalar[i],m=o.material.uniforms;
      const hedef=i?.738:.649;
      const q=s-hedef;
      const alfa=yollar[i]?yum(-.143,-.071,q)*(1.-yum(.076,.119,q)):0;
      m.perde.value=alfa;
      o.visible=alfa>0||ilk;
      if(alfa<=0)continue;
      m.cizgi.value=yollar[i].yol;
      m.isil.value=1.25*yum(-.068,-.001,q);
      // En yakında dahi kamera taşların arasından geçer. Dikey kadrajda
      // parçaların yüksekliğini artırıp geçişin iki yanını içeri al.
      const don=.0056*Math.sin(t*.57+4.19*i);
      if(i===0){
        o.position.set(kar(-.914,-1.022,dar)+don,kar(.011,.094,dar),kar(-1.282,-1.286,dar));
        o.rotation.set(kar(-.398,-.226,dar)+2.84*q,kar(-.542,-.155,dar)-4.72*q,-.295-2.14*q,'YXZ');
        o.scale.setScalar(kar(.079,.052,dar));
      }else{
        o.position.set(kar(-1.337,-1.199,dar)+don,kar(.035,.069,dar),kar(-1.575,-1.612,dar));
        o.rotation.set(kar(.136,.285,dar)-3.13*q,kar(.499,.037,dar)+3.23*q,-.254+2.39*q,'YXZ');
        o.scale.setScalar(kar(.073,.043,dar));
      }
      m.olcek.value=Math.min(450,u.uOlcek.value*o.scale.x/Math.max(.001,o.position.distanceTo(kam.position)));
    }
    ilk=false;
  };
}
