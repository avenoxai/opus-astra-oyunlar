import * as T from 'three'

// Bahçeyi çay hizasından tek seferde altı yöne çiz. Yakın planda
// kromun, pirincin ve camın yansıttığı görüntü buradan geliyor.
export function kupHazirla(gl,hdr,telefon,ciz){
  const en=telefon?128:224
  const tur=gl.TEXTURE_CUBE_MAP
  const yuz=gl.TEXTURE_CUBE_MAP_POSITIVE_X
  const mip=hdr&&!!gl.getExtension('OES_texture_float_linear')
  const kup=gl.createTexture()
  gl.activeTexture(gl.TEXTURE0+11)
  gl.bindTexture(tur,kup)
  gl.texParameteri(tur,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(tur,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(tur,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE)
  gl.texParameteri(tur,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(tur,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  for(let i=0;i<6;i++)
    gl.texImage2D(yuz+i,0,mip?gl.RGBA16F:gl.RGBA8,en,en,0,gl.RGBA,mip?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null)
  gl.bindTexture(tur,null)
  const f=gl.createFramebuffer(),d=gl.createRenderbuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,f)
  gl.bindRenderbuffer(gl.RENDERBUFFER,d)
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,en,en)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)
  gl.bindRenderbuffer(gl.RENDERBUFFER,null)
  gl.viewport(0,0,en,en)
  const cam=new T.PerspectiveCamera(90,1,.018,64)
  const taban=new T.Matrix3(),kd=new T.Matrix4(),yer=new T.Vector3()
  cam.position.set(0,.846,0)
  for(let i=0;i<6;i++){
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,yuz+i,kup,0)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Yansıma yüzeyi hazırlanamadı')
    gl.clear(gl.DEPTH_BUFFER_BIT)
    if(i===2||i===3)cam.up.set(0,0,i===2?1:-1)
    else cam.up.set(0,-1,0)
    const yon=yer.set(0,0,0).setComponent(i>>1,i%2?-1:1)
    cam.lookAt(yon.add(cam.position))
    cam.updateMatrixWorld()
    kd.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    taban.setFromMatrix4(cam.matrixWorld)
    for(let j=6;j<9;j++)taban.elements[j]*=-1
    ciz(kd,taban,cam.position,en)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.deleteRenderbuffer(d);gl.deleteFramebuffer(f)
  gl.activeTexture(gl.TEXTURE0+11)
  gl.bindTexture(tur,kup);gl.generateMipmap(tur)
  return kup
}
