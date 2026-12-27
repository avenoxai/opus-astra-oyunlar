uniform float zaman;
uniform vec4 diger, delik, hava, gokDurum;
uniform vec3 kamera, gunes;
uniform vec2 ekran;
uniform sampler2D gurultu;
const float PI=3.141592654;
float doy(float x){return clamp(x,0.,1.);}
float gur(vec2 v){return texture(gurultu,(v+.5)/256.).x;}
float gur0(vec2 v){return textureLod(gurultu,(v+.5)/256.,0.).x;}
float kare(float v){return v*v;}
// Tek bir bozuk piksel bulanıklıkta koca siyah kutuya dönüşür: sayı olmayan ve taşan değer burada elenir.
vec3 temiz(vec3 c){
  uvec3 b=floatBitsToUint(c)&uvec3(0x7f800000u);
  return b.x==0x7f800000u||b.y==0x7f800000u||b.z==0x7f800000u?vec3(0.):clamp(c,0.,64.);
}
// Masadaki alan derinliği simit ve sandalyedeki yüzü de kapsasın.
// Uzakta kalan ışıklar tam diyafram açıklığıyla dağılıyor.
float bulanma(float v){
  float c=min(.94,max(0.,abs(v)-(v<0.?.225:.081)));
  float masa=1.-smoothstep(.095,.39,delik.w);
  return c*(1.-.769*masa*smoothstep(.01,.15,v)*(1.-smoothstep(.467,.761,v)));
}
vec3 ortam(vec3 v){
  float sun=doy(dot(gunes,v));
  vec3 ton=mix(vec3(1.12,.72,.45),vec3(.35,.68,.98),smoothstep(-.12,.28,v.y));
  ton=mix(ton,vec3(.056,.24,.49),smoothstep(.2,.96,v.y));
  ton=mix(vec3(.25,.15,.105),ton,smoothstep(-.19,.08,v.y));
  vec3 aksam=mix(vec3(1.23,.41,.18),vec3(.26,.23,.48),smoothstep(-.06,.24,v.y));
  aksam=mix(aksam,vec3(.026,.112,.24),smoothstep(.16,.81,v.y));
  vec3 gece=mix(vec3(.055,.043,.093),vec3(.002,.007,.037),smoothstep(-.08,.59,v.y));
  ton=mix(ton,aksam,smoothstep(.02,.58,hava.x));
  ton=mix(ton,gece,smoothstep(.45,.99,hava.x));
  return ton+mix(vec3(1.,.64,.32),vec3(1.,.27,.083),hava.x)*(.22*pow(sun,4.)+1.65*pow(sun,38.)+4.*pow(sun,510.))*(1.-.98*smoothstep(.42,.94,hava.x));
}
