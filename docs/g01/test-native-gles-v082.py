# Native Mesa EGL/GLES shader regression; uses exact JS-generated mesh and texture.
import os,ctypes as C,re,json
from pathlib import Path
import numpy as np
from PIL import Image
os.environ['EGL_PLATFORM']='surfaceless';os.environ['LIBGL_ALWAYS_SOFTWARE']='1'
E=C.CDLL('libEGL.so.1'); G=C.CDLL('libGL.so.1'); I=C.c_int; U=C.c_uint; F=C.c_float; P=C.c_void_p; S=C.c_char_p
root=Path(__file__).resolve().parents[2]; out=Path(os.environ['MESH_OUT']);
if os.environ.get('G01_NEW_TARGETS'):out=out/'new-targets'
size=800

def fn(lib,name,ret,*args):
 f=getattr(lib,name);f.restype=ret;f.argtypes=args;return f
D=fn(E,'eglGetDisplay',P,P)(None); a=I();b=I();assert fn(E,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I))(D,C.byref(a),C.byref(b));assert fn(E,'eglBindAPI',U,U)(0x30A0)
attrs=(I*15)(0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24,0x3033,1,0x3040,4,0x3038); cfg=P();n=I();assert fn(E,'eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I))(D,attrs,C.byref(cfg),1,C.byref(n)) and n.value
surf=fn(E,'eglCreatePbufferSurface',P,P,P,C.POINTER(I))(D,cfg,(I*5)(0x3057,size,0x3056,size,0x3038));ctx=fn(E,'eglCreateContext',P,P,P,P,C.POINTER(I))(D,cfg,None,(I*3)(0x3098,2,0x3038));assert surf and ctx;assert fn(E,'eglMakeCurrent',U,P,P,P,P)(D,surf,surf,ctx)
def gl(name,ret,*args):return fn(G,'gl'+name,ret,*args)
print('GLES renderer:',gl('GetString',S,U)(0x1F01), 'version:',gl('GetString',S,U)(0x1F02),flush=True)
source=(root/'games/g01-pottery/modules/ceramic3d.js').read_text(); program=gl('CreateProgram',U)()
for key,kind in [('VS',0x8B31),('FS',0x8B30)]:
 text=re.search(r'const '+key+r'=`(.*?)`;',source,re.S).group(1).encode();sh=gl('CreateShader',U,U)(kind);s=S(text);gl('ShaderSource',None,U,I,C.POINTER(S),P)(sh,1,C.byref(s),None);gl('CompileShader',None,U)(sh);ok=I();gl('GetShaderiv',None,U,U,C.POINTER(I))(sh,0x8B81,C.byref(ok));log=C.create_string_buffer(8192);gl('GetShaderInfoLog',None,U,I,P,P)(sh,8192,None,log);assert ok.value,log.value;gl('AttachShader',None,U,U)(program,sh);print('PASS shader',key,flush=True)
gl('LinkProgram',None,U)(program);ok=I();gl('GetProgramiv',None,U,U,C.POINTER(I))(program,0x8B82,C.byref(ok));assert ok.value;gl('UseProgram',None,U)(program)
vb=U();ib=U();tex=U();gl('GenBuffers',None,I,C.POINTER(U))(1,C.byref(vb));gl('GenBuffers',None,I,C.POINTER(U))(1,C.byref(ib));gl('GenTextures',None,I,C.POINTER(U))(1,C.byref(tex));gl('BindBuffer',None,U,U)(0x8892,vb);gl('BindBuffer',None,U,U)(0x8893,ib)
for name,offset in [(b'aPos',0),(b'aNormal',12),(b'aUV',24)]:
 i=gl('GetAttribLocation',I,U,S)(program,name);assert i>=0;gl('EnableVertexAttribArray',None,U)(i);gl('VertexAttribPointer',None,U,I,U,C.c_ubyte,I,P)(i,3,0x1406,0,36,P(offset))
gl('BindTexture',None,U,U)(0x0DE1,tex)
for k,v in [(0x2801,0x2703),(0x2800,0x2601),(0x2802,0x812F),(0x2803,0x812F)]:gl('TexParameteri',None,U,U,I)(0x0DE1,k,v)
gl('Enable',None,U)(0x0B71);gl('Viewport',None,I,I,I,I)(0,0,size,size);gl('ClearColor',None,F,F,F,F)(0,0,0,0)
loc=lambda x:gl('GetUniformLocation',I,U,S)(program,x.encode()); uni=lambda x,v:gl('Uniform1f',None,I,F)(loc(x),v)
colors={'celadon':'86b5a2','light':'acc9ba','deep':'5c8c71','jade':'79b7b3','grey':'8c9f9d','dark':'427568'}
for path in sorted(out.glob('P*-mesh.json')):
 d=json.loads(path.read_text());v=np.array(d['vertices'],np.float32); ix=np.array(d['indices'],np.uint16);assert v.size%9==0 and ix.max()<v.size//9 and np.isfinite(v).all(); assert len(d['radii'])==32
 gl('BufferData',None,U,C.c_ssize_t,P,U)(0x8892,v.nbytes,P(v.ctypes.data),0x88E4);gl('BufferData',None,U,C.c_ssize_t,P,U)(0x8893,ix.nbytes,P(ix.ctypes.data),0x88E4)
 im=Image.open(out/(d['id']+'-uv.png')).convert('RGBA'); t=np.array(im);gl('TexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x1908,im.width,im.height,0,0x1908,0x1401,P(t.ctypes.data));gl('GenerateMipmap',None,U)(0x0DE1);
 uni('uAspect',1);uni('uShine',0);rgb=[(int(colors[d['glaze']][i:i+2],16)/255)**2.2 for i in (0,2,4)];gl('Uniform3f',None,I,F,F,F)(loc('uColor'),*rgb);gl('Uniform1i',None,I,I)(loc('uInlay'),0);gl('Uniform3f',None,I,F,F,F)(loc('uInkColor'),*( [.040,.031,.023] if d.get('inlay')=='dark' else [.91,.84,.68]))
 for view,angle in ([('front',0),('side',0),('top',0),('front',180)] if d['id'] in ('P02','P05','P07') else [('front',0)]):
  theta=-angle*np.pi/180+(np.pi/2 if view=='side' else 0); tilt=(1.50 if view=='top' else .30 if view=='side' else 1.02) if d['id']=='P07' else (.98 if view=='top' else .30);xyz=v.reshape(-1,9)[:,:3];z=-np.sin(theta)*xyz[:,0]+np.cos(theta)*xyz[:,2];y=np.cos(tilt)*xyz[:,1]-np.sin(tilt)*z;scale=min(1.35/max(.1,float(y.max()-y.min())),.78/d['radius']);uni('uScale',scale);uni('uTilt',tilt);uni('uCenterY',float((y.min()+y.max())/2));uni('uAngle',theta);gl('Clear',None,U)(0x4000|0x100);gl('DrawElements',None,U,I,U,P)(4,len(ix),0x1403,None);pixels=np.zeros((size,size,4),np.uint8);gl('ReadPixels',None,I,I,I,I,U,U,P)(0,0,size,size,0x1908,0x1401,P(pixels.ctypes.data));err=gl('GetError',U)();assert err==0,hex(err); assert np.count_nonzero(pixels[:,:,3])>10000;Image.fromarray(pixels[::-1]).save(out/f"{d['id']}-3d-{view}-{angle}.png");print('PASS',d['id'],view,angle,'vertices',v.size//9,'triangles',len(ix)//3,flush=True)
