// Gerilme dalgası iki yönde kulelere doğru ilerler. Halatlardaki
// ayrılma anını çelikte ve çıkan kıvılcımlarda aynı eğri belirler.
float askiAni(float x,float z){
  return .041+abs(x)*.000503+(z>0.? .047:0.)+.012*sin(floor(x/17.9)*3.8);
}
float askiYolu(float x){
  float k=min(abs(x),537.);
  return 65.-k*k*.000027939;
}
const vec3 donmeEksen=vec3(.201,.883,.578);
vec4 asmaYuku(float x,float yuk,float t,float k){
  float r=clamp(abs(x)/779.,0.,1.);
  float uc=smoothstep(414.,614.,abs(x))*(1.-smoothstep(11.,139.,yuk));
  float bas=.379*r*r+.114*uc;
  float u=smoothstep(bas,.68+.28*r,t);
  float h=sin(3.14159*u);
  float ic=1.-smoothstep(.06,.74,r);
  float yuksel=ic*.236*k*k+.51*h+.199*h*ic;
  float g=sin(3.14159*k)*.013*sin(x*.027+zaman*11.);
  return vec4(yuksel+g,.123*h,(3.57+1.67*r)*u*u,u);
}
