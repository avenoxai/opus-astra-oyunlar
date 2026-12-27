uniform vec4 cephe;
vec3 dalgaRenk(vec3 c,vec3 p,vec3 n,int tip){
  float S=cephe.w,sehir=smoothstep(.05,.4,S);
  vec2 yol=(p.xz-cephe.xy)/S;
  float r=length(yol);
  float yas=cephe.z+.75-sqrt(.5625+.000625*r);
  if(yas<-.146||yas>.72)return c;
  float guc=smoothstep(0.,.067,cephe.z)*(1.-smoothstep(1.72,2.6,cephe.z));
  vec2 yon=yol/max(1.,r);
  vec2 u=yol;
  float bolge=gur0(floor((u+u.yx*vec2(.32,-.32))*.0057)+38.);
  float kara=tip==7||tip==19?0.:1.;
  // Şebeke önce kararır. Mahalleler farklı anlarda yeniden enerji alır.
  float gec=yas-.129*bolge;
  float kes=smoothstep(.017,.071,yas)*(1.-smoothstep(.17,.298,gec));
  float geri=exp(-kare((gec-.33)*13.6));
  float parlak=doy(dot(c,vec3(.62,1.31,.29)));
  c*=1.+guc*sehir*(geri*kara*(.57+1.42*bolge)-kes*(.51+.37*kara));
  c+=guc*sehir*kara*geri*parlak*vec3(.52,.187,.034);
  if(yas>.34)return c;

  // Cephe yer şekillerinde parçalanır. Sırtın dışındaki soğuk vurgu
  // ile içerideki kısa, kızıl yansıma aynı kökten yayılır.
  float genis=gur0(u*.00461);
  float pul=gur0(u*.048+genis*2.8);
  float h=genis*.69+pul*.31;
  float faz=yas+.028*(genis-.5)+.009*(pul-.5)-.000055*p.y/S;
  float tel=exp(-abs(faz)*134.);
  float tepe=exp(-kare(faz*20.4));
  float iz=exp(-abs(faz-.074-.022*genis)*67.);
  float enerji=guc/(1.+.000124*r);
  vec3 aydinlik;
  if(kara==0.){
    float yumak=gur0(u*.097+pul*3.12+vec2(0.,yas*15.));
    float kirik=smoothstep(.42,.819,.42*yumak+.38*pul+.2*genis+.085*tepe);
    float kopuk=exp(-kare((faz-.044)*11.76))*kirik;
    float hat=exp(-abs(faz-.145-.032*pul)*42.);
    aydinlik=vec3(.056,.61,.94)*tepe*(.35+1.48*h);
    aydinlik+=vec3(1.31,2.24,2.6)*(tel*(.43+kirik)+kopuk);
    aydinlik+=vec3(.18,.53,.72)*hat*kirik+vec3(1.6,.682,.185)*iz*kirik;
  }else{
    float yonelim=doy(.46+.54*n.y-.61*dot(yon,n.xz));
    float dik=.56+.44*yonelim;
    float tasma=smoothstep(.26,.83,h+.34*parlak);
    float sinir=(tip==20||tip==21)?1.64:1.;
    aydinlik=vec3(.038,.237,.58)*tepe*(.28+tasma)*dik;
    aydinlik+=vec3(.66,1.62,2.51)*tel*(.14+1.78*tasma)*dik;
    aydinlik+=vec3(1.23,.441,.089)*iz*(.16+.86*parlak+.87*pul)*dik;
    aydinlik*=sinir;
  }
  return c+enerji*aydinlik*mix(.6,1.,sehir);
}
