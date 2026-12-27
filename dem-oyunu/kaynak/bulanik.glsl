in vec2 uv;
out vec4 cikti;
uniform highp sampler2D kaynak;
uniform vec2 adim;
uniform float esik;
// Tek bir bozuk piksel bulanıklıkta koca siyah kutuya dönüşür: sayı olmayan ve taşan değer burada elenir.
vec3 temiz(vec3 c){
  uvec3 b=floatBitsToUint(c)&uvec3(0x7f800000u);
  return b.x==0x7f800000u||b.y==0x7f800000u||b.z==0x7f800000u?vec3(0.):clamp(c,0.,64.);
}
void main(){
  vec3 c=temiz(texture(kaynak,uv).rgb)*4.;
  c+=temiz(texture(kaynak,uv+adim).rgb);
  c+=temiz(texture(kaynak,uv-adim).rgb);
  c+=temiz(texture(kaynak,uv+vec2(-adim.x,adim.y)).rgb);
  c+=temiz(texture(kaynak,uv+vec2(adim.x,-adim.y)).rgb);
  c*=.125;
  float b=max(c.x,max(c.y,c.z));
  cikti=vec4(c*max(.0,b-esik)/max(b,.000001),1.);
}
