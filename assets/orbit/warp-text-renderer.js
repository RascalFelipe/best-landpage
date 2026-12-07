// One canvas / one draw call for all words, using React Bits' WarpText shader.
import { vertex, fragment } from './vendor/react-bits/warp-text-shader.js?v=dc360f5baf9f';
function makeAtlas(pieces,max=4096){
  const dpr=Math.min(devicePixelRatio||1,1.5),width=Math.min(2048,max);let x=0,y=0,row=0;
  for(const p of pieces){const pad=Math.max(14,p.h*1.05),w=Math.ceil((p.w+2*pad)*dpr),h=Math.ceil((p.h+2*pad)*dpr);if(x+w>width){x=0;y+=row;row=0;}p.tile={x,y,w,h,pad,dpr};x+=w;row=Math.max(row,h);}
  const height=y+row;if(height>max)return null;
  const atlasCanvas=document.createElement('canvas');atlasCanvas.width=width;atlasCanvas.height=height;const ctx=atlasCanvas.getContext('2d');
  for(const p of pieces){const s=p.type,t=p.tile;ctx.save();ctx.translate(t.x,t.y);ctx.scale(dpr,dpr);ctx.fillStyle=s.color;
    if(p.graphic){ctx.translate(t.pad+p.w/2,t.pad+p.h/2);if(p.graphic==='swatch'){const {rx,ry,dot}=p.geometry;ctx.rotate(22*Math.PI/180);ctx.strokeStyle=s.color;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(rx-dot+.32,-ry+dot,dot,0,Math.PI*2);ctx.fill();}else ctx.fillRect(-p.w/2,-.5,p.w,1);}
    else{ctx.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;ctx.letterSpacing=s.letterSpacing==='normal'?'0px':s.letterSpacing;ctx.textBaseline='alphabetic';const metrics=ctx.measureText(p.text);const asc=metrics.fontBoundingBoxAscent||parseFloat(s.fontSize)*.8,desc=metrics.fontBoundingBoxDescent||parseFloat(s.fontSize)*.2;ctx.fillText(p.text,t.pad,t.pad+(p.h-asc-desc)/2+asc);}
    ctx.restore();p.atlas=[t.x/width,t.y/height,t.w/width,t.h/height];}
  return atlasCanvas;
}
// Nonlinear ribbon deformation for browsers with WebGL disabled. Rasterize once,
// then bend a continuous mesh along a curl; inactive words remain a single draw.
function createCanvasWarp(field){
  const canvas=document.createElement('canvas');canvas.className='vortex-shader';canvas.setAttribute('aria-hidden','true');const ctx=canvas.getContext('2d');if(!ctx)return null;field.append(canvas);let pieces=[],atlas;
  function prepare(items){pieces=items;atlas=makeAtlas(items);if(!atlas)return false;field.dataset.renderer='canvas';return true;}
  function draw(width,height,time){
    const dpr=Math.min(devicePixelRatio||1,1.25);if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const p of pieces){if(p.opacity<.002)continue;const m=p.matrix,t=p.tile;ctx.setTransform(dpr*m[0],dpr*m[1],dpr*m[2],dpr*m[3],dpr*p.px,dpr*p.py);ctx.globalAlpha=p.opacity;
      if(p.energy<.015){ctx.drawImage(atlas,t.x,t.y,t.w,t.h,-t.w/t.dpr/2,-t.h/t.dpr/2,t.w/t.dpr,t.h/t.dpr);continue;}
      const pw=t.w/t.dpr,ph=t.h/t.dpr,cols=Math.min(16,Math.max(8,Math.ceil(p.w/20))),rows=3,cw=pw/cols,ch=ph/rows,amp=p.h*p.energy*.24,phase=time*.4+p.seed*.12;
      const point=(sx,sy)=>{const u=(sx-pw/2)/Math.max(p.w/2,1),theta=u*2.1+phase;return{x:sx-pw/2,y:(sy-ph/2)*(1+Math.cos(theta)*p.energy*.12)+Math.sin(theta)*amp};};
      function triangle(a,b,c,sx,sy,second){
        const center={x:(a.x+b.x+c.x)/3,y:(a.y+b.y+c.y)/3};ctx.save();ctx.beginPath();for(const [i,pt] of [a,b,c].entries()){const dx=pt.x-center.x,dy=pt.y-center.y,len=Math.max(1,Math.hypot(dx,dy));const x=pt.x+dx/len*.25,y=pt.y+dy/len*.25;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.closePath();ctx.clip();
        const sign=second?-1:1,A=(b.x-a.x)/cw*sign,B=(b.y-a.y)/cw*sign,C=(c.x-a.x)/ch*sign,D=(c.y-a.y)/ch*sign;ctx.transform(A,B,C,D,a.x-A*sx-C*sy,a.y-B*sx-D*sy);ctx.drawImage(atlas,t.x,t.y,t.w,t.h,0,0,pw,ph);ctx.restore();
      }
      for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const x=col*cw,y=row*ch,a=point(x,y),b=point(x+cw,y),c=point(x,y+ch),d=point(x+cw,y+ch);triangle(a,b,c,x,y,false);triangle(d,c,b,x+cw,y+ch,true);}
    }
    ctx.globalAlpha=1;
  }
  function clear(){pieces=[];atlas=null;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);delete field.dataset.renderer;}
  return{prepare,draw,clear};
}
export function createWarpRenderer(field) {
  const canvas=document.createElement('canvas');canvas.className='vortex-shader';canvas.setAttribute('aria-hidden','true');
  const options={alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'};
  const gl2=canvas.getContext('webgl2',options),gl=gl2||canvas.getContext('webgl',options);
  if(!gl){field.dataset.warpFallback='WebGL unavailable';return createCanvasWarp(field);}
  let lost=false,program,buffer,texture,pieces=[],data=new Float32Array(0),atlasCanvas;
  const uniforms={};
  try {
    const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
    const legacyVertex=vertex.replace('#version 300 es','').replace(/^in /gm,'attribute ').replace(/^out /gm,'varying ');
    const legacyFragment=fragment.replace('#version 300 es','').replace(/^in /gm,'varying ').replace('out vec4 fragColor;','').replaceAll('fragColor','gl_FragColor').replaceAll('texture(','texture2D(');
    const vs=shader(gl.VERTEX_SHADER,gl2?vertex:legacyVertex),fs=shader(gl.FRAGMENT_SHADER,gl2?fragment:legacyFragment);
    program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [name,size,offset] of [['position',2,0],['uv',2,2],['atlas',4,4],['effect',3,8]]){const at=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,size,gl.FLOAT,false,44,offset*4);}
    texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const values={uWarpStrength:.32,uWarpScale:2.2,uSpeed:.4,uPointerInfluence:.38,uPointerStrength:.62,uPointerActive:.85,uRefraction:.012,uChromatic:.2,uRipple:0,uMotion:1,uLens:2,uIntro:0,uReveal:1,uBackdrop:0};
    for(const [key,value] of Object.entries(values))gl.uniform1f(gl.getUniformLocation(program,key),value);
    uniforms.time=gl.getUniformLocation(program,'uTime');uniforms.pointer=gl.getUniformLocation(program,'uPointer');
    gl.uniform4fv(gl.getUniformLocation(program,'uClicks[0]'),new Float32Array(16));
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
  }catch(error){field.dataset.warpFallback=error.message;console.warn('Warp Text fallback:',error.message);gl.getExtension('WEBGL_lose_context')?.loseContext();return createCanvasWarp(field);}
  field.append(canvas);field.dataset.renderer='webgl';
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;field.dataset.renderer='dom';});
  function prepare(items) {
    if(lost)return false;
    pieces=items;atlasCanvas=makeAtlas(pieces,gl.getParameter(gl.MAX_TEXTURE_SIZE));if(!atlasCanvas){field.dataset.warpFallback='Texture limit';return false;}
    gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlasCanvas);
    data=new Float32Array(pieces.length*6*11);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    field.dataset.renderer='webgl';return true;
  }
  function draw(width,height,time){
    if(lost||field.dataset.renderer!=='webgl')return;
    const dpr=Math.min(devicePixelRatio||1,1.25);
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);gl.viewport(0,0,canvas.width,canvas.height);}
    let at=0;
    for(const p of pieces){const t=p.tile,m=p.matrix,pw=t.w/t.dpr,ph=t.h/t.dpr;for(const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){const lx=(u-.5)*pw,ly=(v-.5)*ph;data[at++]=(p.px+m[0]*lx+m[2]*ly)/width*2-1;data[at++]=1-(p.py+m[1]*lx+m[3]*ly)/height*2;data[at++]=u;data[at++]=v;for(const value of p.atlas)data[at++]=value;data[at++]=pw/ph;data[at++]=p.energy;data[at++]=p.opacity;}}
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);gl.uniform1f(uniforms.time,time);gl.uniform2f(uniforms.pointer,.5+Math.sin(time*.33)*.18,.5+Math.cos(time*.27)*.16);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,pieces.length*6);
  }
  function clear(){pieces=[];atlasCanvas=null;if(!lost){gl.clear(gl.COLOR_BUFFER_BIT);}delete field.dataset.renderer;}
  return {prepare,draw,clear};
}
