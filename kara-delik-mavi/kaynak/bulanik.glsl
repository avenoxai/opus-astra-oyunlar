in vec2 uv;
out vec4 cikti;
uniform highp sampler2D kaynak;
uniform vec2 adim;
uniform float esik;
void main(){
  vec3 c=texture(kaynak,uv).rgb*4.;
  c+=texture(kaynak,uv+adim).rgb;
  c+=texture(kaynak,uv-adim).rgb;
  c+=texture(kaynak,uv+vec2(-adim.x,adim.y)).rgb;
  c+=texture(kaynak,uv+vec2(adim.x,-adim.y)).rgb;
  c*=.125;
  float b=max(c.x,max(c.y,c.z));
  cikti=vec4(c*max(.0,b-esik)/max(b,.000001),1.);
}
