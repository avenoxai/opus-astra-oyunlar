// Haberleşme uydusunun sağ ve sol kanatları üzerinde üçer
// güneş paneli var. Uçtaki mafsalı önce yatır, sonra içerideki
// mafsalla beraber döndür. Tutucular ayrılınca paneller tek tek uçar.
void gunesKanadi(mat2 rx,mat2 ry,mat2 rz,inout vec3 pos,inout vec3 n){
  float t=olcek.w;
  float yan=sign(P.x);
  float s=step(.0,yan);
  vec3 q=P;
  vec3 norm=N;
  float evre=.0;
  float f=0.;
  vec3 a=normalize(vec3(.116,.894,.712));
  float u=smoothstep(.18,.868,t);
  float yar=sin(3.14159*u);
  if(M.w>=61.&&M.w<=63.){
    float k=M.w-61.;
    float gec=.012*k+.069*s;
    vec3 yatak=vec3(0.,-.093,-.271);
    vec3 mil=vec3(.0,.87758,-.47943);
    // Serbest kalan panel kendi ağırlık merkezi çevresinde döner.
    vec3 merkezP=vec3(yan*(3.5725+2.593*k),0.,0.)+yatak;
    float ac=smoothstep(.281+gec,.722+gec,t);
    float tur=ac*yan*(5.56+k*1.87);
    vec3 pim=normalize(vec3(.78+s,.8+k,.44));
    q=merkezP+cevir(q-merkezP,pim,tur);
    norm=cevir(norm,pim,tur);
    for(int j=2;j>=0;j--){
      float l=float(j);
      if(l>k)continue;
      vec3 p=yatak+vec3(yan*(2.276+2.593*l),0.,0.);
      float bas=.039+.051*(2.-l)+.059*s;
      float ayar=(j==1?-.98:1.17)*yan;
      float kat=ayar*smoothstep(bas,bas+.23,t);
      kat+=sin((t-bas)*39.)*.152*smoothstep(bas+.13,bas+.27,t);
      q=p+cevir(q-p,mil,kat);
      norm=cevir(norm,mil,kat);
    }
    f=sin(3.14159*smoothstep(.179+gec,.717+gec,t));
    q+=f*vec3(yan*(1.16+1.64*k),(.84+k*.98)*yan,3.22-k);
    evre=gec+.027*k;
    u=smoothstep(.152+evre,.784+evre,t);
    a=normalize(a+vec3(-.17*k,.103*yan,.03));
    yar=sin(3.14159*u);
    sicak=yar*.376;
  }
  q*=olcek.xyz;
  q.yz=rx*q.yz;q.xy=rz*q.xy;q.xz=ry*q.xz;
  norm.yz=rx*norm.yz;norm.xy=rz*norm.xy;norm.xz=ry*norm.xz;
  vec3 b=konum.xyz-delik.xyz;
  float aci=(3.82+4.11*evre)*pow(u,1.41);
  vec3 kuyruk=cevir(b,a,aci);
  kuyruk.y+=yar*(.256+evre*.41)*min(delik.w,his.z);
  n=cevir(norm,a,aci);
  pos=delik.xyz+(kuyruk+cevir(q,a,aci))*(1.-u);
}
