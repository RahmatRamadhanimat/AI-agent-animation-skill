import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export function priceCard(root,skin){
  const group=new T.Group();
  root.add(group);
  function block(x,y,z,w,d,h,color,r){
    const m=new T.Mesh(new RoundedBoxGeometry(w,d,h,2,r),
      new T.MeshStandardMaterial({color,roughness:.58,metalness:.08}));
    m.castShadow=m.receiveShadow=true;
    m.position.set(x,y,z);group.add(m);
  }
  block(0,0,.025,.054,.047,.304,'#80472c',.009);
  // Lesung pegangan, jari blok dan ibu jari membungkus sisi luar tangkai.
  block(.004,0,.003,.098,.094,.091,skin,.016);
  block(.02,-.035,.026,.072,.053,.043,skin,.014);
  block(0,0,-.122,.067,.058,.035,'#e7ad5e',.008);
  block(0,0,.248,.46,.042,.239,'#ffa842',.02);
  block(0,-.018,.248,.437,.017,.218,'#16353b',.008);
  block(0,.018,.248,.433,.017,.211,'#144340',.009);
  block(0,.03,.25,.115,.012,.097,'#f9ecca',.006);
  block(0,.031,.313,.152,.012,.016,'#efa444',.004);
  block(0,.031,.19,.143,.012,.012,'#efa444',.004);
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=384;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#17343c';ctx.fillRect(0,0,768,384);
  ctx.textAlign='center';ctx.fillStyle='#ffca67';ctx.font='bold 55px sans-serif';
  ctx.fillText('•   K O P I   •',384,97);
  ctx.fillStyle='#fff4ce';ctx.font='900 140px "DejaVu Sans", sans-serif';
  ctx.fillText('Rp70.000',384,266,704);
  ctx.fillStyle='#6fe0cd';ctx.fillRect(215,317,338,10);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(.422,.206),new T.MeshBasicMaterial({map,toneMapped:false}));
  sign.position.set(0,-.028,.248);sign.rotation.x=Math.PI/2;group.add(sign);
  return {group,sign};
}

// Ambil sampel warna dan kedalaman dari render 3D yang sama. Kaburkan latar
// jauh saja. Batas radius kecil menjaga siluet pemeran.
export function lens(renderer,scene,camera,w,h){
  const rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:2});
  rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
  const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const uniforms={src:{value:rt.texture},depthMap:{value:rt.depthTexture},focus:{value:1},
    near:{value:camera.near},far:{value:camera.far}};
  const shader=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 v;
    void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 v;
    uniform sampler2D src,depthMap;
    uniform float near,far,focus;
    void main(){
      float z=near*far/(far-texture2D(depthMap,v).x*(far-near));
      float blur=smoothstep(.24,1.74,z-focus);
      vec3 col=texture2D(src,v).rgb;
      if(blur>.01){
        vec2 dir=vec2(1.,0.);
        for(int j=1;j<=13;j++){
          dir=mat2(-.737,.676,-.676,-.737)*dir;
          col+=texture2D(src,v+dir*vec2(.5625,1.)*.0031*sqrt(float(j))*blur).rgb;
        }
        col/=14.;
      }
      vec2 p=v-.5;
      col*=1.-.36*smoothstep(.08,.48,dot(p,p));
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
  return focus=>{
    uniforms.focus.value=focus;
    renderer.setRenderTarget(rt);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(screen,ortho);
  };
}
