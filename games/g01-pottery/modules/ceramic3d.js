import {isPlate,platePoint} from './plate.js';
import {manual,partVisible,partGeometry} from './assembly.js';
import {standImage} from './assets.js';
// G01 V0.8 — native WebGL 1 rotational mesh. No CDN or external dependencies.
import {geometry,radiusAt} from './render.js';
import {patternPoints} from './inlay.js';
import {COLORS} from './model.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const TAU=Math.PI*2;
// Outer profile retains all 32 stored control points; rim and inner wall are derived.
export function buildCeramicMesh(w,segments=96){
 const g=geometry(w),H=g.height/100,rad=t=>Math.max(.04,radiusAt(w.radii,t,w.shapeVersion!==2)*g.max/100),bottom=rad(1),top=rad(0),thick=clamp(top*({P01:.075,P02:.048,P03:.085,P04:.105,P05:.095,P06:.10}[w.potteryId]||.085),.032,.095),floor=H*.09;
 const p=[];const add=(r,y,t,m=0)=>p.push({r:Math.max(0,r),y,t,m});
 // Recessed underside and rounded foot (axis to outer base).
 add(0,-H/2+.04,1,-1);add(bottom*.64,-H/2+.04,1,-1);add(bottom*.70,-H/2+.025,1,-1);add(bottom*.72,-H/2-.015,1,-1);add(bottom*.76,-H/2-.042,1,-1);add(bottom*.89,-H/2-.042,1,-1);add(bottom*.95,-H/2-.025,1,-1);add(bottom*.98,-H/2-.005,1,-1);
 for(let i=0;i<=124;i++){const t=1-i/124;add(rad(t),H*(.5-t),t,1)}
 // Rounded mouth lip, connecting outer and inner walls.
 for(let j=1;j<=12;j++){const a=j*Math.PI/12;add(top-thick/2+thick/2*Math.cos(a),H/2+thick/2*Math.sin(a),0,0)}
 if(isPlate(w)){
 // Interior is a shallow dish with a broad floor, following the student's outer profile.
 // Monotonic radial rings prevent folded UVs even with an imperfect student rim.
 const inner=top-thick,clear=Math.max(.08,H*.18),endT=1-clear/H;
 let prev=inner;
 // Follow the actual outer wall with inward clearance; never cross the wall.
 for(let i=1;i<=92;i++){const t=i/92*endT,r=Math.min(prev,Math.max(.035,rad(t)-thick));prev=r;add(r,H*(.5-t),t,1);}
 const floorY=H*(.5-endT),floorR=prev;
 for(let i=1;i<=24;i++){const t=i/24;add(floorR*(1-t),floorY-.015*Math.sin(t*Math.PI/2),1,1);}

 }else{for(let i=1;i<=116;i++){const t=i/116*(1-floor/H);add(Math.max(.025,rad(t)-thick),H*(.5-t),t,0)}
 const last=p.at(-1);add(last.r*.85,last.y-.025,1);add(last.r*.5,last.y-.035,1);add(0,last.y-.035,1);}
 const vertices=[],indices=[];for(let j=0;j<p.length;j++){const a=p[j],lo=p[Math.max(0,j-1)],hi=p[Math.min(p.length-1,j+1)],dr=hi.r-lo.r,dy=hi.y-lo.y,L=Math.hypot(dr,dy)||1;for(let k=0;k<=segments;k++){const theta=-Math.PI+TAU*k/segments,s=Math.sin(theta),c=Math.cos(theta);const plate=isPlate(w),interior=plate&&j>=p.length-116;vertices.push(a.r*s,a.y,a.r*c,dy/L*s,-dr/L,dy/L*c,interior?.5+a.r*s/(2*top):k/segments,interior?.5+a.r*c/(2*top):a.t,plate&&!interior?Math.min(a.m,0):a.m)}}
 for(let j=0;j<p.length-1;j++)for(let k=0;k<segments;k++){const a=j*(segments+1)+k,b=a+segments+1;indices.push(a,b,a+1,a+1,b,b+1)}
 // Lathed body plus genuinely volumetric swept ceramic attachments. No saved radii are altered.
 if(w.potteryId==='P05'){
   const R=Math.max(...p.map(x=>x.r));
   const tube=(path,radius,inner=false)=>{
     const rings=36,N=24,base=vertices.length/9;
     for(let j=0;j<=rings;j++){let t=j/rings,[x,y,z]=path(t),a=path(Math.max(0,t-.001)),b=path(Math.min(1,t+.001)),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;let nx=-dy/L,ny=dx/L,rr=radius(t);for(let k=0;k<=N;k++){let q=k/N*TAU,cs=Math.cos(q),sn=Math.sin(q),sign=inner?-1:1;vertices.push(x+rr*nx*cs,y+rr*ny*cs,z+rr*sn,nx*cs*sign,ny*cs*sign,sn*sign,0,0,0)}}
     for(let j=0;j<rings;j++)for(let k=0;k<N;k++){let a=base+j*(N+1)+k,b=a+N+1;indices.push(a,b,a+1,a+1,b,b+1)}return {base,rings,N};
   };
   // Spout starts inside the outer wall, curves up; open bore with annular lip.
   const custom=manual(w)?partGeometry(w,H,R,top,rad):null;
   const spout=custom?custom.spout:t=>[rad(.59)*.83+R*(.89*t+.13*t*t),H*(-.09+.12*t+.48*t*t),0];
   const sr=custom?custom.sr:t=>R*(.22-.105*t);if(partVisible(w,'spout')){const outer=tube(spout,sr),inner=tube(spout,t=>sr(t)*.66,true);
   for(let k=0;k<outer.N;k++){let a=outer.base+outer.rings*(outer.N+1)+k,b=inner.base+inner.rings*(inner.N+1)+k;indices.push(a,a+1,b,a+1,b+1,b)}}
   // Oval handle attaches near shoulder and lower flank, following the current silhouette.
   const handle=custom?custom.handle:t=>{let a=Math.PI*t;return [-((1-t)*rad(.27)+t*rad(.78))*.91-R*.68*Math.sin(a),H*(.23-.51*t),0]};if(partVisible(w,'handle'))tube(handle,custom?custom.hr:t=>R*(.105+.015*Math.sin(Math.PI*t)));
   const legacyLid=[{r:0,y:H/2+.055},{r:top*.83,y:H/2+.055},{r:top*1.08,y:H/2+.085},{r:top*1.1,y:H/2+.12},{r:top*.88,y:H/2+.18},{r:top*.48,y:H/2+.23},{r:top*.16,y:H/2+.25},{r:top*.15,y:H/2+.31},{r:top*.30,y:H/2+.35},{r:top*.28,y:H/2+.40},{r:0,y:H/2+.43}];
   for(const lid of (custom?[...(partVisible(w,'lid')?[custom.lid]:[]),...(partVisible(w,'knob')?[custom.knob]:[])]:[legacyLid])){const base=vertices.length/9,N=64;for(let j=0;j<lid.length;j++){const a=lid[j],lo=lid[Math.max(0,j-1)],hi=lid[Math.min(lid.length-1,j+1)],dr=hi.r-lo.r,dy=hi.y-lo.y,L=Math.hypot(dr,dy)||1;for(let k=0;k<=N;k++){let t=k/N*TAU;vertices.push(a.r*Math.sin(t),a.y-(custom?0:.05),a.r*Math.cos(t),dy/L*Math.sin(t),-dr/L,dy/L*Math.cos(t),0,0,0)}}for(let j=0;j<lid.length-1;j++)for(let k=0;k<N;k++){let a=base+j*(N+1)+k,b=a+N+1;indices.push(a,b,a+1,a+1,b,b+1)}}
 }
 let radius=0,yMin=Infinity,yMax=-Infinity;for(let i=0;i<vertices.length;i+=9){radius=Math.max(radius,Math.hypot(vertices[i],vertices[i+2]));yMin=Math.min(yMin,vertices[i+1]);yMax=Math.max(yMax,vertices[i+1])}if(vertices.length/9>65535)throw Error('16-bit mesh limit');
 return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),height:yMax-yMin,radius,profile:p,yMin,yMax,footRadius:bottom*.89};
}
export function textureCanvas(w){const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;const c=cv.getContext('2d'),pts=patternPoints(w),filled=new Set(w.filled||[]),g=geometry(w);const xy=p=>isPlate(w)?[platePoint(p).u*cv.width,platePoint(p).v*cv.height]:[(.5+Math.asin(clamp((p.x-.5)*1.7,-.98,.98))/TAU)*cv.width,(.18+.64*p.y)*cv.height];
 const width=clamp(3.2/g.max*cv.width/TAU,6.5,9.0);c.lineCap='round';c.lineJoin='round';
 // Only consecutive filled samples are joined. Never create unworked strokes or rear ornament.
 function pass(color,line){c.strokeStyle=color;c.fillStyle=color;c.lineWidth=line;let prev=null;pts.forEach((p,i)=>{if(!filled.has(i)){prev=null;return}const q=xy(p);if(prev&&!p.first&&Math.hypot(q[0]-prev[0],q[1]-prev[1])<60){c.beginPath();c.moveTo(...prev);c.lineTo(...q);c.stroke()}else{c.beginPath();c.arc(q[0],q[1],line/2,0,TAU);c.fill()}prev=q})}
 pass('#ffffff',width);return cv;
}
const VS=`attribute vec3 aPos;attribute vec3 aNormal;attribute vec3 aUV;uniform float uAngle,uScale,uAspect,uTilt,uCenterY; varying vec3 vN,vP,vUV;void main(){float s=sin(uAngle),c=cos(uAngle);mat3 rot=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 p=rot*aPos,n=rot*aNormal;float t=sin(uTilt),q=cos(uTilt);mat3 tilt=mat3(1.,0.,0.,0.,q,t,0.,-t,q);p=tilt*p;n=tilt*n;vP=p;vN=n;vUV=aUV;gl_Position=vec4(p.x*uScale/uAspect,(p.y-uCenterY)*uScale,-p.z*.12,1.);}`;
// GGX microfacet BRDF + procedural softbox environment. No image-based HDR dependencies.
const FS=`precision highp float; varying vec3 vN,vP,vUV;uniform vec3 uColor,uInkColor;uniform float uShine;uniform sampler2D uInlay;const float PI=3.14159265;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float D(float nh,float r){float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/max(.00001,PI*d*d);}float G(float nv,float r){float k=(r+1.)*(r+1.)/8.;return nv/(nv*(1.-k)+k);}vec3 lamp(vec3 n,vec3 v,vec3 l,vec3 base,float r,vec3 power){vec3 h=normalize(v+l);float nl=max(dot(n,l),0.),nv=max(dot(n,v),.001),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);vec3 f=vec3(.04)+vec3(.96)*pow(1.-vh,5.);vec3 spec=D(nh,r)*G(nv,r)*G(nl,r)*f/max(.004,4.*nv*nl);return power*nl*(base*(1.-f)/PI+spec);}
void main(){vec3 n=normalize(vN),v=vec3(0.,0.,1.);vec2 uv=vUV.xy;float grain=noise(uv*vec2(650.,350.)),mottle=noise(uv*vec2(46.,33.));vec4 ink=texture2D(uInlay,uv);vec3 base=mix(uColor,uInkColor,smoothstep(.10,.90,ink.a)*smoothstep(.45,.95,vUV.z)*.99);base*=.91+.15*mottle+.035*grain;float raw=1.-smoothstep(-.85,-.1,vUV.z);base=mix(base,vec3(.31,.22,.135)*(.82+.35*grain),raw);float r=mix(.18+.10*mottle,.72,raw);vec3 outc=base*(.29+.18*max(n.y,0.));outc+=lamp(n,v,normalize(vec3(-.65,.8,1.)),base,r,vec3(2.1,1.92,1.68));outc+=lamp(n,v,normalize(vec3(.75,.25,.5)),base,.42,vec3(.75,.90,.85));outc+=lamp(n,v,normalize(vec3(.15,.85,-.65)),base,.35,vec3(1.2,1.1,.9));vec3 ref=reflect(-v,n);vec2 b=vec2((ref.x+.52)*3.7,(ref.y-.36)*1.65);vec2 st=vec2((ref.x-.65)*8.,(ref.y-.15)*1.5);float box=exp(-dot(b,b));float strip=exp(-dot(st,st));float fres=.04+.96*pow(1.-max(dot(n,v),0.),5.);outc+=vec3(1.,.95,.85)*box*(.24+.30*fres)*(1.-raw*.92)+vec3(.86,.97,1.)*strip*.20*(1.-raw*.92);outc+=vec3(.12,.16,.14)*fres*(1.-raw*.8);outc+=vec3(1.,.87,.65)*exp(-dot(vec2((ref.x-(1.-uShine*2.))*9.,(ref.y-.3)*2.),vec2((ref.x-(1.-uShine*2.))*9.,(ref.y-.3)*2.)))*.16*sin(clamp(uShine,0.,1.)*PI)*(1.-raw);outc*=.87+.13*smoothstep(-.9,.3,n.y);outc=outc/(outc+vec3(.65));gl_FragColor=vec4(pow(max(outc,vec3(0.)),vec3(1./2.2)),1.);}`;
let state=null,failed=false,reason='',cacheKey='',mesh=null,frameKey='';
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function init(){if(state||failed)return state;try{const cv=document.createElement('canvas');cv.width=cv.height=1024;const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL unavailable');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;reason='context lost';state=null});const program=gl.createProgram(),vs=shader(gl,gl.VERTEX_SHADER,VS),fs=shader(gl,gl.FRAGMENT_SHADER,FS);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);const vb=gl.createBuffer(),ib=gl.createBuffer(),tex=gl.createTexture();gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const [name,off] of [['aPos',0],['aNormal',12],['aUV',24]]){const i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,off)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);state={cv,gl,program,vb,ib,tex};return state}catch(e){failed=true;reason=String(e);return null}}
export function ceramicStatus(){return state&&!failed?'WebGL 실제 3D · Premium Celadon':failed?'Canvas 대체 · '+reason:'3D 준비 중'}
export function drawCeramic3D(c,w,width,height,{angle=0,zoom=1,panX=0,panY=0,appear=1,background=false,view="front",shine=0}={}){try{const s=init();if(!s||s.gl.isContextLost())return false;const {gl,cv,program}=s;const key=JSON.stringify([w.potteryId,w.shapeVersion,w.artVersion,w.radii,w.pattern,w.patternLayout,w.inlayVersion,w.filled,w.inlay,w.glaze,w.assemblyMode,w.parts]);if(cacheKey!==key){mesh=buildCeramicMesh(w);gl.bindBuffer(gl.ARRAY_BUFFER,s.vb);gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,s.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);gl.bindTexture(gl.TEXTURE_2D,s.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,textureCanvas(w));gl.generateMipmap(gl.TEXTURE_2D);cacheKey=key;frameKey='';}const tilt=isPlate(w)?(view==='top'?1.50:view==='side'?.30:1.02):(view==='top'?.98:.30);const dim=Math.min(1024,Math.max(480,Math.round(Math.max(width,height))));const theta=-angle*Math.PI/180+(view==='side'?Math.PI/2:0),ct=Math.cos(theta),st=Math.sin(theta),q=Math.cos(tilt),t=Math.sin(tilt);let minY=Infinity,maxY=-Infinity;for(let i=0;i<mesh.vertices.length;i+=9){let z=-st*mesh.vertices[i]+ct*mesh.vertices[i+2],y=q*mesh.vertices[i+1]-t*z;minY=Math.min(minY,y);maxY=Math.max(maxY,y)}const centerY=(minY+maxY)/2,scale=Math.min(1.35/Math.max(.1,maxY-minY),.78/mesh.radius);const f=[key,angle%360,dim,view,Math.round(shine*30)].join('|');if(f!==frameKey){if(cv.width!==dim){cv.width=cv.height=dim;}gl.viewport(0,0,dim,dim);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const u=n=>gl.getUniformLocation(program,n);gl.uniform1f(u('uAngle'),theta);gl.uniform1f(u('uCenterY'),centerY);gl.uniform1f(u('uScale'),scale);gl.uniform1f(u('uAspect'),1);gl.uniform1f(u('uTilt'),tilt);gl.uniform1f(u('uShine'),shine);const rgb=(COLORS[w.glaze]||COLORS.celadon).slice(1).match(/../g).map(x=>Math.pow(parseInt(x,16)/255,2.2));gl.uniform3fv(u('uColor'),rgb);gl.uniform3fv(u('uInkColor'),w.inlay==='dark'?[.040,.031,.023]:[.91,.84,.68]);gl.uniform1i(u('uInlay'),0);gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL draw error');frameKey=f;}
 const size=Math.min(width,height)*(background?.78:.98)*zoom,x=width/2+panX,y=height*(background?.36:.43)+panY;const floor=y-(q*mesh.yMin-centerY)*scale*size/2;
 c.save();c.globalAlpha=appear;
 if(background){drawPedestal(c,x,floor,Math.max(size*.22,mesh.radius*scale*size*.48,mesh.footRadius*scale*size*.85),Math.max(4,mesh.footRadius*scale*size*.55),{zoom,baseY:height*.36+(floor-y)/zoom});}
 c.drawImage(cv,x-size/2,y-size/2,size,size);
 c.restore();return true}catch(e){failed=true;reason=String(e);return false}}
// Procedural display plinth, excluded from transparent artwork exports.
export function drawPedestal(c,x,y,r,foot,{zoom=1,baseY=y}={}){const im=standImage();if(im){const scale=Math.max(.1,Math.min(r*2/420,(c.canvas.height-baseY-12)/(489-221)*zoom)); c.save();c.drawImage(im,x-256*scale,y-221*scale,512*scale,512*scale);c.translate(x,y);c.scale(1,.24);const sh=c.createRadialGradient(0,0,0,0,0,foot*1.4);sh.addColorStop(0,"#12251a99");sh.addColorStop(1,"#12251a00");c.fillStyle=sh;c.fillRect(-foot*1.5,-foot*1.5,foot*3,foot*3);c.restore();return}const h=r*.24,ry=r*.15; c.save();c.translate(x,y+ry*.12);
 let shadow=c.createRadialGradient(0,h,0,0,h,r*1.15);shadow.addColorStop(0,'#20160f77');shadow.addColorStop(1,'#20160f00');c.save();c.translate(0,h);c.scale(1,.19);c.translate(0,-h);c.fillStyle=shadow;c.fillRect(-r*1.2,h-r*1.2,r*2.4,r*2.4);c.restore();
 const wood=c.createLinearGradient(-r,0,r,0);wood.addColorStop(0,'#654026');wood.addColorStop(.25,'#bd8750');wood.addColorStop(.53,'#8b5732');wood.addColorStop(1,'#583521');c.fillStyle=wood;c.beginPath();c.moveTo(-r,0);c.lineTo(-r,h);c.ellipse(0,h,r,ry,0,Math.PI,0,true);c.lineTo(r,0);c.closePath();c.fill();
 c.fillStyle='#9d683f';c.beginPath();c.ellipse(0,0,r,ry,0,0,TAU);c.fill();c.strokeStyle='#d8b46d';c.lineWidth=Math.max(1,r*.015);c.stroke();c.fillStyle='#496d57';c.beginPath();c.ellipse(0,0,r*.88,ry*.78,0,0,TAU);c.fill();
 c.save();c.scale(1,.25);let contact=c.createRadialGradient(0,0,0,0,0,foot*1.4);contact.addColorStop(0,'#12251a99');contact.addColorStop(1,'#12251a00');c.fillStyle=contact;c.fillRect(-foot*1.5,-foot*1.5,foot*3,foot*3);c.restore();c.restore();}
