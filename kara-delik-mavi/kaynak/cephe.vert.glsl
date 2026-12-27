// xy birleşmenin sabit dünya konumu, z geçen saniye, w darbenin gücü.
uniform vec4 cephe;
void dalgaGec(inout vec3 p,inout vec3 n){
  vec2 yol=p.xz-cephe.xy;
  float r=length(yol);
  // r = 2400 t + 1600 t². Her köşeye varış anını bulmak, dıştaki
  // halkalarda da salınımın süresini sabit tutar.
  float yas=cephe.z+.75-sqrt(.5625+.000625*r);
  if(yas<-.21||yas>.49)return;
  float guc=cephe.w*smoothstep(0.,.079,cephe.z)*(1.-smoothstep(1.72,2.6,cephe.z));
  guc*=(1.-smoothstep(.06,.53,olcek.w))/(1.+r*.000144);
  float tepe=exp(-212.*yas*yas);
  float ard=yas-.071;
  float salinim=sin(26.*ard)*exp(-50.*ard*ard);
  float yuk=43.*tepe-11.*salinim;
  if(M.z==7.){
    // Su yüzeyi dış halkalarda seyrekleşir. Geniş omuz dar
    // köpük hattının tek bir üçgenin arasına düşmesini önler.
    yuk=max(0.,yuk+61.*exp(-114.*yas*yas));
  }else if(M.z==16.){
    // Sığlıkta temeli kıyı ile birlikte taşı, deniz tabanını suya çıkarma.
    yuk*=smoothstep(-3.58,-1.22,p.y);
  }else if(M.z!=19.&&M.z!=20.&&M.z!=21.){
    // Temel zemine bağlı kalır, üst katlar dışarı eğilip geri salınır.
    vec2 yon=yol/max(1.,r);
    float kol=clamp(p.y-egim.z,0.,197.);
    float aci=guc*(.162*tepe-.119*salinim);
    p.xz+=yon*kol*aci;
    n.y-=aci*dot(n.xz,yon);
  }
  p.y+=guc*yuk;
}
