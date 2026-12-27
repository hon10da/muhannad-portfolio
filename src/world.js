import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js'
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js'
import glyphs from './glyphs.json'
import girlUrl from './girl.glb?url&inline'
import skinUrl from './girl.webp?url&inline'
import {beat,SPB} from './sound.js'
import {projects,FIRST,LAST,STOPS} from './data.js'

/* the moment in the clip where her foot lands on each of the 32 beats */
const LOOP=18.233333,STEPS=[-0.062,0.564,1.142,1.705,2.293,2.869,3.447,4.021,4.578,5.131,5.687,6.253,6.842,7.402,7.952,8.534,9.131,9.669,10.223,10.796,11.36,11.933,12.548,13.151,13.748,14.314,14.845,15.399,15.971,16.518,17.061,17.606]
const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c)
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(41)
const W=6.4,H=4,GAP=15
const ease=t=>t*t*t*(t*(t*6-15)+10)

const CODE={pink:'#ff7ab0',gold:'#ffd27a',blue:'#7fd4ff',mint:'#8ff0c4',plain:'#f3e8f2',dim:'#9d8bb0'}
/* little pieces of code, one colour per word */
const SNIPPETS=[
 [[['const ','pink'],['jar','blue'],[' = ','dim'],['useJar','gold'],['()','plain']],[['jar','blue'],['.','dim'],['fill','gold'],['(','plain'],["'mango'",'mint'],[')','plain']],[['order','gold'],['(jar)','plain']]],
 [[['candles','blue'],['.','dim'],['forEach','gold'],['(c ','plain'],['=>','pink'],[' {','plain']],[['  c.','plain'],['light','gold'],['()','plain']],[['})','plain']]],
 [[['<Table','pink'],[' seat','gold'],['={4}','mint']],[['  view','gold'],['="window"','mint']],[['/>','pink']]],
 [[['if ','pink'],['(found) {','plain']],[['  campus','blue'],['.','dim'],['pin','gold'],['(item)','plain']],[['}','plain']]],
 [[['async ','pink'],['function ','pink'],['build','gold'],['() {','plain']],[['  await ','pink'],['design','gold'],['()','plain']],[['  return ','pink'],['website','blue']],[['}','plain']]],
]
function snippetTex(lines){const c=document.createElement('canvas');c.width=512;c.height=lines.length*66+20;const x=c.getContext('2d');x.font='600 42px ui-monospace,Consolas,Menlo,monospace';x.textBaseline='middle'
  lines.forEach((l,i)=>{let px=8;for(const [t,k] of l){x.fillStyle=CODE[k];x.fillText(t,px,43+i*66);px+=x.measureText(t).width}});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.userData={a:c.height/c.width};return t}
function bandTex(){const c=document.createElement('canvas');c.width=4096;c.height=96;const x=c.getContext('2d');x.font='600 58px ui-monospace,Consolas,Menlo,monospace';x.textBaseline='middle'
  const w=[['const ','pink'],['muhannad','blue'],[' = { ','plain'],['designs','gold'],[': ','dim'],['true','mint'],[', ','dim'],['codes','gold'],[': ','dim'],['true','mint'],[' }   ','plain'],['while','pink'],['(music) ','plain'],['dance','gold'],['()   ','plain'],['<Portfolio ','pink'],['/>   ','pink'],['design','gold'],['()','plain'],['.then','blue'],['(build)     ','plain']]
  const W=w.reduce((a,[t])=>a+x.measureText(t).width,0),k=4096/W;x.scale(k,1);let px=0;for(const [t,q] of w){x.fillStyle=CODE[q];x.fillText(t,px,50);px+=x.measureText(t).width}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t}
const RAIN='{}<>/;=()01#*+[]';
function rainTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.font='700 50px ui-monospace,Consolas,Menlo,monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';[...RAIN].forEach((t,i)=>x.fillText(t,(i%4)*64+32,(i>>2)*64+34));const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
function dot(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}

function noiseTex(){const n=256,h=new Float32Array(n*n),d=new Uint8Array(n*n*4)
  for(const [f,a] of [[8,1],[16,.5],[32,.25],[64,.12]]){const g=Array.from({length:f*f},rnd);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*f,v=y/n*f,i=u|0,j=v|0,s=t=>t*t*(3-2*t),p=s(u-i),q=s(v-j),G=(X,Y)=>g[(X%f)+(Y%f)*f]
    h[y*n+x]+=a*((G(i,j)*(1-p)+G(i+1,j)*p)*(1-q)+(G(i,j+1)*(1-p)+G(i+1,j+1)*p)*q)}}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=h[y*n+x],k=(y*n+x)*4;d[k]=128+(h[y*n+(x+1)%n]-c)*900;d[k+1]=128+(h[((y+1)%n)*n+x]-c)*900;d[k+2]=c/1.87*255;d[k+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
/* a round stage woven from threads: a twisted basket with a star pattern for the floor */
function threads(){const n=84,R=1.5,r=1.02,top=.62,p=[],c=[],a=C('#8dffe0'),b=C('#7d7bff'),q=(rad,i,y)=>[Math.cos(i/n*6.28319)*rad,y,Math.sin(i/n*6.28319)*rad]
  const line=(A,B,x,y)=>{p.push(...A,...B);c.push(x.r,x.g,x.b,y.r,y.g,y.b)}
  for(let i=0;i<n;i++){line(q(R,i,top),q(r,i+17,.03),a,b);line(q(R,i,top),q(r,i-17,.03),b,a);line(q(R,i,top),q(R,i+31,top),a,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}

export function createWorld(canvas,{onReady,onOpen,onDance}){
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, small=Math.min(innerWidth,innerHeight)<560
  const renderer=new THREE.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'})
  renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.05
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2('#070a1c',.026)
  const camera=new THREE.PerspectiveCamera(45,1,.1,400)
  const glowTex=dot(), time={value:0}, tint={value:C('#6a7cff')}
  const hemi=new THREE.HemisphereLight('#a9b8ff','#2a2f6e',1.8),moonL=new THREE.DirectionalLight('#eaf0ff',2.4),rim=new THREE.PointLight('#ffd2a6',22,7,1.7)
  moonL.position.set(-5,9,7);scene.add(hemi,moonL,rim)

  /* sky */
  const nt=noiseTex(),nz={value:nt}
  const sky=new THREE.Mesh(new THREE.SphereGeometry(200,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{tint,time,nz},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 tint;uniform float time;uniform sampler2D nz;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);
      vec3 c=mix(vec3(.005,.006,.026),vec3(.002,.002,.008),smoothstep(0.,.55,y))+tint*tint*.095*exp(-y*7.5);
      float m=texture2D(nz,v.xz/(y+.35)*.12+time*.0012).b;
      c+=mix(vec3(.006,.012,.045),tint*.03,m)*smoothstep(.42,.8,m)*smoothstep(0.,.25,y);
      vec2 g=v.xz/(y+.2)*46.,id=floor(g);float s=step(.965,h(id));
      c+=s*smoothstep(.16,.0,length(fract(g)-.5))*(.7+.4*sin(time*1.4+id.x))*smoothstep(.06,.3,y);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`}));sky.renderOrder=9;scene.add(sky)
  const moon=new THREE.Group()
  moon.add(new THREE.Mesh(new THREE.CircleGeometry(7,64),new THREE.ShaderMaterial({fog:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float m=n(u*4.+2.)*.6+n(u*9.)*.3+n(u*22.)*.1;float r=length(u-.5)*2.;gl_FragColor=vec4(mix(vec3(.93,.96,1.),vec3(.5,.6,.82),smoothstep(.35,.7,m))*(1.02-.35*r*r),smoothstep(1.,.975,r));
#include <colorspace_fragment>
}`,transparent:true})))
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#5b78e0',blending:THREE.AdditiveBlending,opacity:.5,fog:false,depthWrite:false}));halo.scale.setScalar(44);halo.position.z=-1;moon.add(halo);scene.add(moon)

  /* water */
  const water=new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{nz,tint,time,mx:{value:0},cam:{value:V(0,0,0)}},
    vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 w;uniform vec3 tint,cam;uniform float time,mx;uniform sampler2D nz;
    void main(){vec2 p=w.xz;float dist=length(w-cam);
      vec2 g=texture2D(nz,p*vec2(.022,.05)+time*.006).rg+texture2D(nz,p*vec2(.05,.11)-time*.009).rg-1.004;
      vec3 N=normalize(vec3(-g.x*.42,1.,-g.y*.42));vec3 E=normalize(cam-w);float f=pow(1.-max(dot(N,E),0.),4.);
      vec3 R=reflect(-E,N);float y=max(R.y,0.);
      vec3 c=mix(vec3(.005,.006,.026),vec3(.002,.002,.008),smoothstep(0.,.5,y))+tint*tint*.085*exp(-y*6.);
      vec3 M=normalize(vec3(mx-cam.x,22.,-95.));float k=max(dot(R,M),0.);float s=pow(k,130.)*1.5+pow(k,14.)*.14;
      c+=vec3(.62,.78,1.)*s;
      float fog=1.-exp(-pow(dist*.018,2.));c=mix(c,vec3(.005,.006,.026)+tint*tint*.095,fog);
      gl_FragColor=vec4(c,mix(.6,.97,max(f,fog)));
      #include <colorspace_fragment>
      }`}));water.rotation.x=-Math.PI/2;water.renderOrder=2;scene.add(water)
  const depth=new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.MeshBasicMaterial({color:'#07040f',fog:false}));depth.rotation.x=-Math.PI/2;depth.position.y=-9;scene.add(depth)

  /* where every stop looks */
  const spots=[],zOf=i=>-(i-FIRST)*GAP-21
  for(let i=0;i<STOPS;i++)spots.push({z:zOf(i)})
  const END=V(0,0,zOf(LAST+3)-4)

  /* 3D code signs standing in the water, and lines of code floating above it */
  const font=new FontLoader().parse(glyphs),len=-zOf(STOPS)+22,glows=[],gcol=[],o=new THREE.Object3D()
  const bob=m=>{m.onBeforeCompile=s=>{s.uniforms.tm=time;s.vertexShader=s.vertexShader.replace('void main() {','uniform float tm;void main() {').replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);mvPosition=instanceMatrix*mvPosition;mvPosition.y+=sin(tm*.8+instanceMatrix[3].x*3.+instanceMatrix[3].z)*.09;mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)};return m}
  const signs=[['{ }','#ff6fa8'],['</>','#ffc35c'],['( )','#6fc8ff'],['=>','#ff6fa8'],[';','#7fe8bb'],['< >','#b793ff'],['[ ]','#ffc35c'],['#','#6fc8ff'],['&&','#7fe8bb']],per=small?6:9
  signs.forEach(([t,c],si)=>{const g=new TextGeometry(t,{font,size:1,depth:.2,curveSegments:5,bevelEnabled:true,bevelThickness:.035,bevelSize:.028,bevelSegments:2});g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-.1)
    const m=new THREE.InstancedMesh(g,bob(new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.42,roughness:.32})),per);m.frustumCulled=false
    for(let i=0;i<per;i++){const z=12-(i+(si+rnd())/signs.length)/per*len,near=z>-13,side=near||(i+si)%2==0?1:-1,front=projects.some((_,j)=>{const d=z-zOf(j+FIRST);return d>-1&&d<13&&(side==(j%2?-1:1)||d>3)}),x=side*((near?(side>0?5.4:6.4):front?8.6:3)+rnd()*rnd()*(near||front?6:9)),s=.5+rnd()*.6,y=rnd()<.45?.12:.3+rnd()*1.5
      o.position.set(x,y,z);o.rotation.set((rnd()-.5)*.3,-side*(.15+rnd()*.5),(rnd()-.5)*.35);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);glows.push(x,y+.3*s,z);const q=C(c);gcol.push(q.r,q.g,q.b)}
    scene.add(m)})
  const texs=SNIPPETS.map(snippetTex),lines=[]
  for(let i=0;i<(small?14:24);i++){const t=texs[i%texs.length],side=i%2?-1:1,w=3.4+rnd()*1.4,m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*t.userData.a),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.78,depthWrite:false,fog:false,side:THREE.DoubleSide}))
    m.position.set(side*(8.4+rnd()*6),1.4+rnd()*5,-8-(i+rnd())/24*(small?24/14:1)*(len-34));m.rotation.y=-side*(.25+rnd()*.3);m.renderOrder=3;m.userData.y=m.position.y;scene.add(m);lines.push(m)}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(glows,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(gcol,3))
  const gp=new THREE.Points(gg,new THREE.PointsMaterial({map:glowTex,vertexColors:true,size:2.8,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false}));gp.frustumCulled=false;gp.renderOrder=4;scene.add(gp)

  /* two stages woven from threads: she starts on the first and lands on the second */
  const TOP=.62,tg=threads(),bt=bandTex();bt.repeat.x=2
  const tl=o=>new THREE.LineSegments(tg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:o,depthWrite:false}))
  const makeStage=()=>{const g=new THREE.Group(),weave=new THREE.Group(),net=tl(.6),mirror=tl(.3);net.renderOrder=4;mirror.scale.y=-1;mirror.renderOrder=1;weave.add(net,mirror)
    for(const [rad,y,col] of [[1.5,TOP,'#a8ffe9'],[1.02,.03,'#8f8bff']]){const m=new THREE.Mesh(new THREE.TorusGeometry(rad,.014,8,120),new THREE.MeshBasicMaterial({color:col}));m.rotation.x=Math.PI/2;m.position.y=y;weave.add(m)}
    const floor=new THREE.Mesh(new THREE.CircleGeometry(1.49,72),new THREE.MeshStandardMaterial({color:'#101a40',roughness:.4,transparent:true,opacity:.78}));floor.rotation.x=-Math.PI/2;floor.position.y=TOP-.012;floor.renderOrder=3;weave.add(floor)
    const pool=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#5a8dff',blending:THREE.AdditiveBlending,opacity:.34,depthWrite:false}));pool.scale.set(7,2.6,1);pool.position.y=.25;pool.renderOrder=3
    const band=new THREE.Mesh(new THREE.CylinderGeometry(1.74,1.74,.23,96,1,true),new THREE.MeshBasicMaterial({map:bt,transparent:true,side:THREE.DoubleSide,depthWrite:false}));band.position.y=TOP-.02;band.renderOrder=6
    g.add(weave,pool,band);scene.add(g);return{g,weave,band,pool,net}}
  const stages=[makeStage(),makeStage()]
  const pulse=k=>{for(const s of stages){s.pool.material.opacity=.34+k*.5;s.net.material.opacity=.6+k*.4;s.band.scale.setScalar(1+k*.035)}}
  /* the rider: the girl, the small woven disc under her feet and its glow */
  const rider=new THREE.Group();scene.add(rider)
  const disc=new THREE.Group(),dn=tl(.85);dn.position.y=-TOP;dn.renderOrder=6;disc.add(dn);{const m=new THREE.Mesh(new THREE.TorusGeometry(1.5,.03,8,80),new THREE.MeshBasicMaterial({color:'#a8ffe9'}));m.rotation.x=Math.PI/2;disc.add(m)}rider.add(disc)
  const spark=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#59e6d0',blending:THREE.AdditiveBlending,opacity:.55,depthWrite:false}));spark.scale.set(3,1.1,1);spark.renderOrder=6;rider.add(spark)
  /* the thread that ties everything together */
  const reach={value:0},rope=new THREE.Group();scene.add(rope)
  const ropeMat=(soft)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time,reach,soft:{value:soft}},
    vertexShader:'varying vec2 u;varying float d;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader:`varying vec2 u;varying float d;uniform float time,reach,soft;void main(){float done=smoothstep(reach+.004,reach-.004,u.x);float near=exp(-abs(u.x-reach)*70.);
      float run=pow(.5+.5*sin(u.x*230.-time*3.4),14.);vec3 c=mix(vec3(.24,.2,.8),vec3(.25,1.,.78),done)*(.55+done*.35)+vec3(.35,.9,.85)*(run*.45+near*.7);
      gl_FragColor=vec4(c,soft*exp(-pow(d*.024,2.))*mix(.12,1.,smoothstep(2.5,7.5,d)));
      #include <colorspace_fragment>
      }`})
  const ropeM=[ropeMat(1),ropeMat(.16),ropeMat(.5)],tieM=new THREE.LineBasicMaterial({color:'#7fe9d2',transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending});let path=null,sizes=[]
  function weaveRope(pts){rope.children.slice().forEach(m=>{m.geometry.dispose();rope.remove(m)});path=new THREE.CatmullRomCurve3(pts,false,'centripetal')
    const N=(pts.length-1)*26,main=new THREE.Mesh(new THREE.TubeGeometry(path,N,.014,6),ropeM[0]),glow=new THREE.Mesh(new THREE.TubeGeometry(path,N,.055,6),ropeM[1]);rope.add(main,glow)
    /* TubeGeometry spreads by length, she moves by stop, so give both the same measure */
    for(const m of [main,glow]){const uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,path.getUtoTmapping(Math.min(1,uv.getX(i))))}
    for(const ph of [0,2.1,4.2]){const p=[],uv=[],q=V(0,0,0);for(let i=0;i<=N*3;i++){const t=i/(N*3),w=.11*Math.sin(Math.min(1,Math.min(t,1-t)*30)*Math.PI/2);path.getPoint(t,q);const a=t*pts.length*7+ph;p.push(q.x+Math.cos(a)*w,q.y+Math.sin(a)*w,q.z);uv.push(t,0)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));rope.add(new THREE.Line(g,ropeM[2]))}
    /* fine ties from the thread to each screen */
    const p=[];screens.forEach((s,i)=>{const a=pts[i+1],m=V(0,0,0),b=V(0,0,0);s.g.updateMatrixWorld(true);for(const y of [1.75,.9,0,-.9,-1.75]){if(tall)b.set(1.2+y*.9,-H/2+.03,.05);else b.set(-W/2+.02,y,.22);s.g.localToWorld(b);let l=a.clone();for(let k=1;k<=10;k++){const t=k/10;m.lerpVectors(a,b,t);m.y-=Math.sin(t*Math.PI)*.16;p.push(l.x,l.y,l.z,m.x,m.y,m.z);l=m.clone()}}})
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));rope.add(new THREE.LineSegments(g,tieM));rope.children.forEach(m=>{m.frustumCulled=false;m.renderOrder=6})}
  let mixer,girl,spin=0,dance=3,groove=0
  const skin=new THREE.TextureLoader().load(skinUrl);skin.flipY=false;skin.colorSpace=THREE.SRGBColorSpace
  new GLTFLoader().parse(Uint8Array.from(atob(girlUrl.split(',')[1]),c=>c.charCodeAt(0)).buffer,'',g=>{girl=g.scene;girl.traverse(m=>{if(m.isMesh){m.frustumCulled=false
      m.material=new THREE.MeshStandardMaterial({map:skin,roughness:.6,metalness:.05})
      m.material.onBeforeCompile=s=>{s.uniforms.uT=tint;s.fragmentShader=s.fragmentShader.replace('void main() {','uniform vec3 uT;void main() {')
        .replace('#include <opaque_fragment>','float fr=pow(1.-max(dot(normalize(vViewPosition),normal),0.),2.6);outgoingLight+=mix(vec3(.4,.75,1.),uT,.3)*fr*.8;\n#include <opaque_fragment>')}}})
    rider.add(girl)
    mixer=new THREE.AnimationMixer(girl);mixer.clipAction(g.animations[0]).play();mixer.setTime(1.6);ready()},e=>{console.warn(e);ready()})

  /* project screens */
  const loader=new THREE.TextureLoader(),hit=[]
  const sg=new THREE.PlaneGeometry(W,H,28,1);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,x*x*.022)}}
  const screens=projects.map((p,i)=>{
    const g=new THREE.Group(),side=i%2?-1:1;g.position.set(side*4.6,3.15,zOf(i+FIRST));g.rotation.y=-side*.2
    const u={map:{value:null},col:{value:C(p.color)},on:{value:0},time,dim:{value:1}}
    const mat=(ref)=>new THREE.ShaderMaterial({transparent:true,depthWrite:!ref,depthTest:true,side:THREE.DoubleSide,uniforms:{...u,ref:{value:ref?1:0}},
      vertexShader:`varying vec2 u2;varying float dd;uniform float time,ref;void main(){u2=uv;vec3 p=position;vec4 w=modelMatrix*vec4(p,1.);if(ref>.5)w.x+=sin(w.y*5.+time*1.6)*.07;vec4 v=viewMatrix*w;dd=-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`varying vec2 u2;varying float dd;uniform sampler2D map;uniform vec3 col;uniform float on,ref,time;
      void main(){vec2 s=vec2(${W.toFixed(1)},${H.toFixed(1)});vec2 q=abs(u2-.5)*s-(s*.5-.16);float r=length(max(q,0.))+min(max(q.x,q.y),0.)-.16;
        float a=smoothstep(.012,-.012,r);float edge=smoothstep(.028,.0,abs(r+.02));
        vec3 c=pow(texture2D(map,clamp((u2-.5)*1.02+.5,0.,1.)).rgb,vec3(2.2));
        float band=smoothstep(.1,.0,abs(u2.y-(1.35-on*1.7)))*(1.-on);
        c=c*mix(.36,1.,on)+col*band*.8+mix(col,vec3(1.),.25)*edge*mix(.12,.85,on);
        float fg=exp(-pow(dd*.03,2.));c=mix(vec3(.006,.008,.03),c,ref>.5?1.:fg);
        gl_FragColor=vec4(c,ref>.5?a*.8*smoothstep(.95,.0,u2.y)*fg*(.35+.65*on):a);
        if(gl_FragColor.a<.01)discard;
#include <colorspace_fragment>
}`,toneMapped:false})
    const m=new THREE.Mesh(sg,mat(false));m.renderOrder=5;m.userData.i=i;g.add(m);hit.push(m)
    const r=new THREE.Mesh(sg,mat(true));r.scale.y=-1;r.position.y=-6.3;r.renderOrder=1;g.add(r)
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:p.color,blending:THREE.AdditiveBlending,opacity:.0,depthWrite:false}));gl.scale.set(14,10,1);gl.position.z=-.9;gl.renderOrder=4;g.add(gl)
    loader.load(p.shot,t=>{t.anisotropy=8;t.colorSpace=THREE.NoColorSpace;u.map.value=t;m.material.uniforms.map.value=r.material.uniforms.map.value=t;renderer.initTexture(t)})
    scene.add(g);return{g,m,r,gl,side,on:0}})

  /* falling characters, fireflies, paper birds */
  const nd=small?70:150,dg=new THREE.PlaneGeometry(.25,.25),drift=new THREE.InstancedMesh(dg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{map:{value:rainTex()}},
    vertexShader:'attribute float ix;attribute vec3 tone;varying vec2 u;varying vec3 c;varying float a;void main(){u=(uv+vec2(mod(ix,4.),3.-floor(ix/4.)))/4.;c=tone;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);a=smoothstep(32.,18.,-p.z);gl_Position=projectionMatrix*p;}',
    fragmentShader:`uniform sampler2D map;varying vec2 u;varying vec3 c;varying float a;void main(){float k=texture2D(map,u).a*a*.9;if(k<.02)discard;gl_FragColor=vec4(c*1.15,k);
      #include <colorspace_fragment>
      }`}),nd)
  {const ix=new Float32Array(nd),tn=new Float32Array(nd*3),pal=['pink','gold','blue','mint','plain'];for(let i=0;i<nd;i++){ix[i]=i%16;C(CODE[pal[rnd()*5|0]]).toArray(tn,i*3)}dg.setAttribute('ix',new THREE.InstancedBufferAttribute(ix,1));dg.setAttribute('tone',new THREE.InstancedBufferAttribute(tn,3))}
  const nb=110,bg=new THREE.PlaneGeometry(.34,.34),burst=new THREE.InstancedMesh(bg,drift.material,nb),B=Array.from({length:nb},()=>{const a=rnd()*6.283,v=1.5+rnd()*3.4;return[Math.cos(a)*v,3.2+rnd()*4.6,Math.sin(a)*v,rnd()*6,.6+rnd()*1.1]})
  {const ix=new Float32Array(nb),tn=new Float32Array(nb*3),pal=['pink','gold','blue','mint','plain'];for(let i=0;i<nb;i++){ix[i]=i%16;C(CODE[pal[i%5]]).toArray(tn,i*3)}bg.setAttribute('ix',new THREE.InstancedBufferAttribute(ix,1));bg.setAttribute('tone',new THREE.InstancedBufferAttribute(tn,3))}
  burst.frustumCulled=false;burst.renderOrder=7;burst.visible=false;scene.add(burst);let pop=9
  const target3=new THREE.Mesh(new THREE.CylinderGeometry(1,1.4,3.6,10),new THREE.MeshBasicMaterial());target3.visible=false;rider.add(target3)
  const D=Array.from({length:nd},()=>[(rnd()-.5)*22,rnd()*9,rnd()*30,rnd()*6,.3+rnd()*.7,.7+rnd()*.9]);drift.frustumCulled=false;drift.renderOrder=6;scene.add(drift)
  const nf=small?110:220,fa=new Float32Array(nf*3),fs=new Float32Array(nf);for(let i=0;i<nf;i++){fa.set([(rnd()-.5)*26,.2+rnd()*7,rnd()*36],i*3);fs[i]=rnd()}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fa,3));fg.setAttribute('s',new THREE.BufferAttribute(fs,1))
  const flies=new THREE.Points(fg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time,cz:{value:0},t:{value:glowTex},px:{value:1}},
    vertexShader:`attribute float s;uniform float time,cz,px;varying float a;void main(){vec3 p=position;p.x+=sin(time*.4+s*40.)*.6;p.y+=sin(time*.6+s*70.)*.35;p.z=cz+3.-mod(cz+3.-p.z+s*7.,36.);vec4 v=viewMatrix*vec4(p,1.);a=(.35+.65*sin(time*1.8+s*90.))*smoothstep(36.,20.,-v.z)*smoothstep(.6,3.,-v.z);gl_PointSize=px*(26.+s*42.)/max(-v.z,.5);gl_Position=projectionMatrix*v;}`,
    fragmentShader:'uniform sampler2D t;varying float a;void main(){gl_FragColor=vec4(vec3(.55,1.,.85)*1.3,texture2D(t,gl_PointCoord).a*max(a,0.));}'}));flies.frustumCulled=false;flies.renderOrder=7;scene.add(flies)
  const wing=new THREE.BufferGeometry();wing.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.28, .34,.02,.05, 0,0,-.12, .34,.02,.05, .86,0,-.16, 0,0,-.12],3));wing.computeVertexNormals()
  const body=new THREE.ConeGeometry(.055,.72,5);body.rotateX(Math.PI/2)
  const bm=new THREE.MeshStandardMaterial({color:'#f6ecf4',side:THREE.DoubleSide,roughness:.8,emissive:'#5f78b8',emissiveIntensity:.35,flatShading:true})
  const flock=new THREE.Group(),birds=Array.from({length:small?6:11},(_,i)=>{const b=new THREE.Group(),l=new THREE.Mesh(wing,bm),r=new THREE.Mesh(wing,bm);r.scale.x=-1;b.add(l,r,new THREE.Mesh(body,bm));const k=Math.ceil(i/2),s=i%2?1:-1
    b.userData={x:s*k*.95+(rnd()-.5)*.4,y:(rnd()-.5)*.9,z:k*.8,f:rnd()*6,l,r};b.scale.setScalar(.62+rnd()*.2);flock.add(b);return b});scene.add(flock)

  /* About: hundreds of code characters fly in and write her name behind her */
  const NW=9,name=(()=>{const c=document.createElement('canvas');c.width=900;c.height=210;const x=c.getContext('2d',{willReadFrequently:true});x.font='900 200px "Inter Variable",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('MUHANNAD',450,112,880)
    const d=x.getImageData(0,0,900,210).data,pts=[],st=small?12:8;for(let y=2;y<210;y+=st)for(let q=2;q<900;q+=st)if(d[(y*900+q)*4+3]>130)pts.push([(q-450)/900*NW,(105-y)/900*NW])
    const n=pts.length,p=new Float32Array(n*3),r0=new Float32Array(n*4),tn=new Float32Array(n*3),pal=['blue','mint','plain','gold','pink','blue','mint'];pts.forEach((a,i)=>{p.set([a[0],a[1],0],i*3);r0.set([rnd(),rnd(),rnd(),i%16],i*4);C(CODE[pal[(rnd()*7)|0]]).toArray(tn,i*3)})
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('r',new THREE.BufferAttribute(r0,4));g.setAttribute('tone',new THREE.BufferAttribute(tn,3))
    const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time,map:{value:drift.material.uniforms.map.value},form:{value:0},stir:{value:0},px:{value:1}},
      vertexShader:`attribute vec4 r;attribute vec3 tone;uniform float time,form,stir,px;varying vec3 c;varying float a,ix;
      void main(){float f=clamp(form*1.7-(position.x/9.+.5)*.45-r.x*.25,0.,1.);f=1.-pow(1.-f,3.);vec3 far=vec3((r.x-.5)*26.,(r.y-.5)*13.,(r.z-.5)*12.);float an=(1.-f)*5.*(r.y-.3);
        vec3 p=mix(far,position,f);float ca=cos(an),sa=sin(an);p.xy=mat2(ca,sa,-sa,ca)*p.xy;p.z+=sin(position.x*1.1-time*1.6)*.16*f;p.y+=sin(position.x*.9-time*1.2)*.05*f;p+=(r.xyz-.5)*vec3(3.4,3.,4.)*stir;
        c=mix(tone*.95,tone*1.35,.5+.5*sin(position.x*1.3-time*2.2));ix=r.w;a=smoothstep(0.,.25,form)*(.35+.65*f);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*length(modelMatrix[0].xyz)*(${small?'.17':'.125'})*projectionMatrix[1][1]/max(-v.z,.5);gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform sampler2D map;varying vec3 c;varying float a,ix;void main(){float i=floor(ix+.5);vec2 u=vec2(gl_PointCoord.x,1.-gl_PointCoord.y);u=(u*.86+.07+vec2(mod(i,4.),3.-floor(i/4.)))/4.;float k=texture2D(map,u).a*a;if(k<.03)discard;gl_FragColor=vec4(c,k);
      #include <colorspace_fragment>
      }`}));m.frustumCulled=false;m.renderOrder=2;m.visible=false;const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#4f6dff',blending:THREE.AdditiveBlending,opacity:0,depthWrite:false,fog:false}));gl.scale.set(NW*1.5,5,1);gl.position.z=-.5;m.add(gl);m.userData.gl=gl;scene.add(m);return m})()
  let formed=0,stir=0
  let dpr=Math.min(devicePixelRatio,small?1.5:1.35),w=1,h=1,tall=false,poses=[]

  function layout(){w=innerWidth;h=innerHeight;tall=w/h<1.05;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.fov=tall?52:45;camera.updateProjectionMatrix();flies.material.uniforms.px.value=dpr*h/800
    const T=Math.tan(camera.fov*Math.PI/360),A=w/h
    poses=[];const add=(p,l)=>poses.push({p,l})
    if(tall){add(V(0,2.5,10.6),V(0,1.05,2));add(V(-9.7,2.5,3.2),V(0,.15,1.8))}
    else{add(V(0,2.35,9.4),V(-.1,1.95,0));add(V(-5.9,2.3,3.4),V(2.3,1.75,-1.05))}
    screens.forEach(s=>{const n=V(0,0,1).applyAxisAngle(V(0,1,0),s.g.rotation.y+(-s.side*.16)),r=V(n.z,0,-n.x)
      const d=tall?W/(2*T*A*.92):Math.max(W/(2*T*A*.57),H/(2*T*.7)),vh=2*T*d,vw=vh*A
      const ox=tall?0:-vw*(s.side>0?.16:.135),oy=tall?-vh*.13:-vh*.045,c=s.g.position.clone().addScaledVector(r,ox);c.y+=oy
      const e=c.clone().addScaledVector(n,d);if(e.y<.7)e.y=.7;add(e,c)})
    const z=i=>zOf(LAST+i)
    add(V(0,3.4,z(1)+7),V(0,3.6,z(1)-8));add(V(0,4.2,z(2)+7),V(0,3.7,z(2)-8))
    add(tall?V(0,2.6,END.z+8.6):V(0,2.2,END.z+8.4),tall?V(0,1.1,END.z):V(0,2.0,END.z))
    stages[0].g.position.set(tall?0:2.3,0,tall?2:1.6);stages[1].g.position.set(tall?0:2.7,0,END.z)
    const cam=new THREE.PerspectiveCamera(),x=V(0,0,0),y=V(0,0,0),q=V(0,0,0),pts=[stages[0].g.position.clone().setY(TOP)];sizes=[1.72,1.72]
    for(let i=FIRST;i<STOPS-1;i++){const o=poses[i],work=i<=LAST,d=o.p.distanceTo(o.l)*(work?tall?.9:1.12:tall?.6:.55),v=T*d
      const [nx,ny,hh]=work?(tall?[.55,-.33,.19]:[-.67,-.1,.37]):i==LAST+1?(tall?[0,.12,.28]:[.5,-.08,.4]):(tall?[.45,.44,.17]:[.58,-.38,.5])
      cam.position.copy(o.p);cam.lookAt(o.l);cam.updateMatrixWorld();cam.matrixWorld.extractBasis(x,y,q)
      pts.push(o.p.clone().addScaledVector(q,-d).addScaledVector(x,nx*v*A).addScaledVector(y,ny*v));sizes.push(hh*2*v/1.77)}
    {const o=poses[1],d=tall?12:13,v=T*d,k=tall?.86:.5;cam.position.copy(o.p);cam.lookAt(o.l);cam.updateMatrixWorld();cam.matrixWorld.extractBasis(x,y,q);name.position.copy(o.p).addScaledVector(q,-d).addScaledVector(x,(tall?0:.46)*v*A).addScaledVector(y,(tall?.76:.56)*v);name.quaternion.copy(cam.quaternion);name.scale.setScalar(k*2*v*A/NW);name.material.uniforms.px.value=h*dpr/2}
    pts.push(stages[1].g.position.clone().setY(TOP));sizes.push(1.72);weaveRope(pts)
  }
  layout();addEventListener('resize',layout)

  let target=0,cur=0,active=-1,mx=0,my=0,sx=0,sy=0,started=false,last=performance.now(),slow=0,frames=0,raf,intro=calm?1:0,dead=false
  const P=V(0,0,0),L=V(0,0,0),tan=V(0,0,1),tc=C('#6a7cff'),ray=new THREE.Raycaster(),mp=new THREE.Vector2(9,9)
  const base=C('#6a7cff'),alt=C('#2fb9d6')
  const move=e=>{mx=e.clientX/w*2-1;my=e.clientY/h*2-1;mp.set(mx,-my)}
  const pick=()=>{const i=active-FIRST;if(i<0||i>=screens.length)return null;ray.setFromCamera(mp,camera);return ray.intersectObject(screens[i].m).length?i:null}
  /* About: take hold of her, turn her round and pull her about, she springs back */
  let drag=null,yaw=0,spinV=0,px=0,py=0,tx=0,ty=0,moved=false
  const inAbout=()=>cur>.6&&cur<1.4
  const down=e=>{moved=false;if(!inAbout()||e.button||e.target.closest?.('a,button,.overlay'))return;move(e);if(e.pointerType=='mouse'&&!onGirl())return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,lt:performance.now()};document.body.classList.add('holding')}
  const pull=e=>{if(!drag||e.pointerId!=drag.id)return;const n=performance.now(),d=e.clientX-drag.lx,s=Math.min(w,900);yaw+=d/s*7;spinV=spinV*.6+d/s*7/Math.max(.008,(n-drag.lt)/1000)*.4;drag.lx=e.clientX;drag.lt=n
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)moved=true
    tx=Math.max(-.9,Math.min(.9,(e.clientX-drag.x)/s*3));ty=e.pointerType=='mouse'?Math.max(-.05,Math.min(1.1,(drag.y-e.clientY)/h*3)):0}
  const drop=e=>{if(!drag||e.pointerId!=drag.id)return;if(performance.now()-drag.lt>90)spinV=0;spinV=Math.max(-14,Math.min(14,spinV));drag=null;tx=ty=0;document.body.classList.remove('holding')}
  addEventListener('pointerdown',down);addEventListener('pointermove',pull);addEventListener('pointerup',drop);addEventListener('pointercancel',drop)
  const click=e=>{if(moved){moved=false;return}if(e.target.closest('a,button,.overlay'))return;move(e);const i=pick();if(i!=null)onOpen(i);else if(onGirl()){pop=0;onDance?.()}}
  const onGirl=()=>{ray.setFromCamera(mp,camera);target3.updateWorldMatrix(true,false);return ray.intersectObject(target3).length>0}
  addEventListener('pointermove',move);addEventListener('click',click)
  function ready(){if(started||dead)return;screens.forEach(s=>s.g.visible=true);renderer.compile(scene,camera);started=true;onReady()}

  function frame(now){if(dead)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000),real=now-last;last=now
    if(document.hidden)return
    if(!calm)time.value+=dt;const t=time.value
    if(started&&intro<1)intro=Math.min(1,intro+dt/2.6)
    cur=calm?Math.round(target):cur+(target-cur)*(1-Math.exp(-dt*7))
    const i=Math.min(STOPS-2,Math.max(0,Math.floor(cur))),f=Math.min(1,Math.max(0,cur-i)),k=f*.42+ease(f)*.58
    active=Math.round(cur)
    P.lerpVectors(poses[i].p,poses[i+1].p,k);L.lerpVectors(poses[i].l,poses[i+1].l,k);P.y+=Math.sin(k*Math.PI)*.45
    const q=1-ease(intro);P.z+=q*9;P.y+=q*5
    sx+=(mx-sx)*(1-Math.exp(-dt*3));sy+=(my-sy)*(1-Math.exp(-dt*3))
    if(!calm){P.x+=sx*.32+Math.sin(t*.3)*.06;P.y+=-sy*.16+Math.sin(t*.42)*.05}
    P.y=Math.max(.5,P.y);camera.position.copy(P);camera.lookAt(L);if(!calm)camera.rotateZ(Math.sin(k*Math.PI)*(i%2?-1:1)*.035)
    const late=cur>LAST
    const go=Math.min(1,Math.max(0,(Math.max(1,i+k)-1)/(STOPS-2))),seg=i+k<1?0:Math.sin(k*Math.PI);reach.value=go;path.getPoint(go,rider.position);path.getTangent(go,tan)
    const land=Math.min(1,Math.max(0,Math.min(i+k-1,STOPS-1-i-k)*5)),sc=THREE.MathUtils.lerp(sizes[i],sizes[i+1],k);rider.position.y+=land*Math.sin(t*1.3)*.04
    const here=Math.abs(cur-1)<.42;formed=calm?+here:Math.max(0,Math.min(1,formed+(here?dt/2.1:-dt/.8)));stir+=(Math.min(1,Math.abs(spinV)*.09+(drag?.12:0))-stir)*(1-Math.exp(-dt*(drag?6:2.4)));name.visible=formed>0;name.material.uniforms.form.value=formed;name.material.uniforms.stir.value=stir;name.userData.gl.material.opacity=formed*.55
    if(!drag){yaw+=spinV*dt;spinV*=Math.exp(-dt*1.7);if(!inAbout()){const home=Math.round(yaw/6.28319)*6.28319;yaw+=(home-yaw)*(1-Math.exp(-dt*4));spinV*=Math.exp(-dt*6)}}else if(!inAbout()){drag=null;tx=ty=0;document.body.classList.remove('holding')}
    px+=(tx-px)*(1-Math.exp(-dt*(drag?14:5)));py+=(ty-py)*(1-Math.exp(-dt*(drag?14:5)));rider.position.x+=px;rider.position.y+=py
    if(girl){girl.scale.setScalar(sc);girl.position.y=.02;const face=Math.atan2(P.x-rider.position.x,P.z-rider.position.z)*.8;let turn=Math.atan2(tan.x,tan.z)-face;turn=Math.atan2(Math.sin(turn),Math.cos(turn));girl.rotation.set(seg*.16,face+turn*seg*.62+yaw,-seg*.1*Math.sign(tan.x)-px*.22,'YXZ')}
    target3.scale.setScalar(sc/1.72*.8);target3.position.y=sc*.9;disc.scale.setScalar(Math.max(.001,land*sc*.24));disc.rotation.y=t*1.1;disc.visible=land>.01;spark.material.opacity=.5*land;spark.scale.set(sc*1.9,sc*.7,1)
    stages[0].g.visible=cur<3.4;stages[1].g.visible=cur>STOPS-4.5
    pop+=dt;const joy=Math.max(0,1-pop/3.2);const mb=beat();groove+=((mb==null?0:1)-groove)*(1-Math.exp(-dt*3))
    if(mb==null)dance+=dt/SPB*.6*(1+joy*1.6)*(1-seg*.55);else{let d=((mb-dance)%4+4)%4;if(d>2)d-=4;dance+=dt/SPB*Math.max(.35,Math.min(1.9,1+d*1.5));if(Math.abs(d)<.02)dance+=d*.3}
    dance=(dance+320)%32;if(mixer&&!calm){const n=dance|0,f=dance-n,a=STEPS[n],b=n==31?STEPS[0]+LOOP:STEPS[n+1];mixer.setTime((a+(b-a)*f+LOOP)%LOOP)}
    const thump=groove*Math.pow(1-(mb==null?1:mb%1),3);pulse(thump);if(burst.visible){B.forEach((b,j)=>{const q=Math.max(0,pop-.02*(j%9));o.position.set(rider.position.x+b[0]*q,rider.position.y+.8+b[1]*q-2.5*q*q,rider.position.z+b[2]*q);o.rotation.set(0,Math.sin(q*3+b[3])*.7,Math.sin(q*2+b[3]));o.scale.setScalar(b[4]*Math.min(1,q*5)*Math.min(1,Math.max(0,(3-pop)*1.4)));o.updateMatrix();burst.setMatrixAt(j,o.matrix)});burst.instanceMatrix.needsUpdate=true}
    ;spin+=dt*(1+joy*9);for(const g of stages){g.weave.rotation.y=spin*.12;g.band.rotation.y=-spin*.16}for(const l of lines){l.visible=l.position.z<P.z&&P.z-l.position.z<46;l.position.y=l.userData.y+Math.sin(t*.5+l.position.z)*.12}
    rim.position.set(rider.position.x+(late?-1.2:1.1),rider.position.y+2.8,rider.position.z+1.9)
    screens.forEach((s,j)=>{const d=Math.abs(cur-(j+FIRST)),on=THREE.MathUtils.smoothstep(1-d,.35,.85);s.on+=(on-s.on)*(calm?1:1-Math.exp(-dt*4));s.g.visible=s.g.position.z<P.z+2&&P.z-s.g.position.z<52
      s.m.material.uniforms.on.value=s.r.material.uniforms.on.value=s.on;s.gl.material.opacity=.1+s.on*.22;s.g.position.y=3.15+Math.sin(t*.6+j)*.06})
    const a=active-FIRST;tc.copy(a>=0&&a<projects.length?C(projects[a].color):active>LAST&&active<STOPS-1?alt:base);tint.value.lerp(tc,1-Math.exp(-dt*1.8))
    sky.position.copy(P);water.position.set(0,0,P.z-60);depth.position.z=P.z-60;water.material.uniforms.cam.value.copy(P)
    const mox=tall?-9:-24;moon.position.set(P.x*.6+(late?0:mox),late?25:tall?40:30,P.z-95);water.material.uniforms.mx.value=moon.position.x
    flies.material.uniforms.cz.value=P.z
    for(let j=0;j<nd;j++){const b=D[j],y=((b[1]-t*.32*b[4])%9+9)%9,z=P.z-3.6-(((P.z-3.6-b[2])%30)+30)%30
      o.position.set(P.x*.5+b[0]+Math.sin(t*.5*b[4]+b[3])*.9,y,z);o.rotation.set(Math.sin(t*b[4]+b[3])*.4,Math.sin(t*.7*b[4]+b[3])*.8,Math.sin(t*.4+b[3])*.35);o.scale.setScalar(b[5]);o.updateMatrix();drift.setMatrixAt(j,o.matrix)}drift.instanceMatrix.needsUpdate=true
    const fx=((t*.55+4)%34)-17;flock.position.set(fx,6.6+Math.sin(t*.3)*.4,P.z-15);flock.rotation.y=Math.PI/2-.35
    birds.forEach(b=>{const u=b.userData,z=Math.sin(t*5.2+u.f)*.62+.1;b.position.set(u.x,u.y+Math.sin(t*1.1+u.f)*.12,-u.z);u.l.rotation.z=z;u.r.rotation.z=-z})
    renderer.render(scene,camera)
    if(++frames%12==0)document.body.style.cursor=pick()!=null&&projects[active-FIRST].live?'pointer':drag?'grabbing':onGirl()?(inAbout()?'grab':'pointer'):''
    /* step quality down on slower computers */
    if(started&&frames>30){slow=real>21&&real<400?slow+(real>34?2:1):Math.max(0,slow-.6);if(slow>36&&dpr>.62){slow=0;dpr=Math.max(.62,dpr*.82);layout()}}
  }
  raf=requestAnimationFrame(frame)
  return{go:v=>{target=v},jump:v=>{target=cur=v},dispose(){dead=true;cancelAnimationFrame(raf);removeEventListener('resize',layout);removeEventListener('pointermove',move);removeEventListener('click',click);removeEventListener('pointerdown',down);removeEventListener('pointermove',pull);removeEventListener('pointerup',drop);removeEventListener('pointercancel',drop);renderer.dispose()}}
}
