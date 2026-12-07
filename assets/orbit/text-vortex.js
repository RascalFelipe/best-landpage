// Staged word streams with React Bits WarpText's swirl/refraction shader.
import { createWarpRenderer } from './warp-text-renderer.js?v=f05ae8732b89';
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const typeProperties = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'fontVariant', 'letterSpacing', 'color', 'textTransform', 'textDecoration'];

export function createTextVortex({ loop, layer, outgoing, incoming }) {
  const field = document.createElement('div');
  field.className = 'vortex-copy';
  field.setAttribute('aria-hidden', 'true');
  const spriteHost=document.createElement('div');field.append(spriteHost);layer.append(field);
  let renderer,fragments = [], mode = '', startedAt = 0, endsAt=0, absorbEnd=0;

  function capture(roots) {
    const origin = layer.getBoundingClientRect(), batch = document.createDocumentFragment();
    const pieces = [];
    function addGraphic(box,graphic,group,color,geometry={}){
      const el=document.createElement('span');el.className='vortex-fragment';el.dataset.decoration=graphic;el.style.width=box.width+'px';el.style.height=box.height+'px';
      if(graphic==='swatch'){
        const {rx,ry,dot}=geometry;
        el.innerHTML=`<svg viewBox="0 0 ${box.width} ${box.height}" width="100%" height="100%"><g transform="translate(${box.width/2} ${box.height/2}) rotate(22)" fill="none" stroke="${color}"><ellipse rx="${rx}" ry="${ry}"/><circle cx="${rx-dot+.32}" cy="${-ry+dot}" r="${dot}" fill="${color}" stroke="none"/></g></svg>`;
      }else el.style.background=`linear-gradient(transparent calc(50% - .5px),${color} calc(50% - .5px),${color} calc(50% + .5px),transparent calc(50% + .5px))`;
      batch.append(el);pieces.push({el,graphic,geometry,type:{color},text:'',x:box.left-origin.left+box.width/2,y:box.top-origin.top+box.height/2,width:origin.width,height:origin.height,w:box.width,h:box.height,kind:'legend',group,seed:group*1.7,offset:0,opacity:0,energy:0,matrix:[1,0,0,1]});
    }
    roots.forEach((root,rootIndex) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent.trim()) continue;
        const heading = !!node.parentElement.closest('h2');
        const tokens = [...node.textContent.matchAll(/\S+/gu)].map(part => ({ text: part[0], index: part.index }));
        const style = getComputedStyle(node.parentElement);
        for (const token of tokens) {
          if (!token.text.trim()) continue;
          const range = document.createRange();
          range.setStart(node, token.index); range.setEnd(node, token.index + token.text.length);
          const box = range.getBoundingClientRect();
          if (!box.width || !box.height) continue;
          const el = document.createElement('span');
          el.className = 'vortex-fragment'; el.textContent = token.text;
          for (const property of typeProperties) el.style[property] = style[property];
          el.style.width = box.width + 'px'; el.style.height = box.height + 'px';
          el.style.lineHeight = box.height + 'px';
          batch.append(el);
          pieces.push({ el, x: box.left - origin.left + box.width / 2, y: box.top - origin.top + box.height / 2,
            width: origin.width, height: origin.height, w:box.width, h:box.height, text:token.text,
            type:Object.fromEntries(typeProperties.map(key=>[key,style[key]])),
            kind:heading?'heading':rootIndex===0?'description':'legend',
            group:rootIndex===1 ? [...root.querySelectorAll('li,p')].indexOf(node.parentElement.closest('li,p')) : 0,
            seed:pieces.length*1.7, offset:0, opacity:0, energy:0, matrix:[1,0,0,1] });
        }
      }
      if(rootIndex===1){
        for(const [group,key] of [...root.querySelectorAll('.loop-key')].entries()){
          const swatch=key.querySelector('.loop-swatch'),style=getComputedStyle(swatch),dot=getComputedStyle(swatch,'::before');
          addGraphic(swatch.getBoundingClientRect(),'swatch',group,style.borderTopColor,{rx:(parseFloat(style.width)-1)/2,ry:(parseFloat(style.height)-1)/2,dot:parseFloat(dot.width)/2});
          const r=key.getBoundingClientRect(),ks=getComputedStyle(key);addGraphic({left:r.left,top:r.top-1.5,width:r.width,height:4},'rule',group,ks.borderTopColor);
          if(parseFloat(ks.borderBottomWidth))addGraphic({left:r.left,top:r.bottom-2.5,width:r.width,height:4},'rule',group,ks.borderBottomColor);
        }
        for(const rule of root.querySelectorAll('.resolved-rule'))addGraphic(rule.getBoundingClientRect(),'rule',0,getComputedStyle(rule).backgroundColor);
      }
    });
    spriteHost.replaceChildren(batch);
    // Align each fragment's glyph bounds, not just its CSS line box. This avoids
    // a baseline jump with the different heading, italic and body typefaces.
    for (const piece of pieces) {
      if(piece.graphic)continue;
      const range = document.createRange(); range.selectNodeContents(piece.el);
      const ink = range.getBoundingClientRect(), box = piece.el.getBoundingClientRect();
      piece.offset = (box.height - ink.height) / 2 - (ink.top - box.top);
    }
    // Readable waves: each title word, then description lines, then each tool group.
    let headingIndex=0; const lines=[],groupCounts=new Map();
    for(const piece of pieces){
      if(piece.kind==='heading')piece.delay=headingIndex++*.17;
      else if(piece.kind==='description'){
        let line=lines.findIndex(y=>Math.abs(y-piece.y)<3);if(line<0){line=lines.length;lines.push(piece.y);}
        const key='line'+line,n=groupCounts.get(key)||0;groupCounts.set(key,n+1);
        piece.delay=.85+line*.18+n*.035;
      }else{
        const key='group'+piece.group,n=groupCounts.get(key)||0;groupCounts.set(key,n+1);
        piece.delay=(mode==='infall'?1.3:1.55)+piece.group*(mode==='infall'?.18:.32)+(piece.graphic?0:n)*(mode==='infall'?.022:.04);
      }
      piece.duration=mode==='infall'?1.43+(pieces.indexOf(piece)%3)*.055:1.12+(pieces.indexOf(piece)%3)*.04;
      piece.el.dataset.wave=piece.kind;piece.el.dataset.group=piece.group;piece.el.dataset.launch=piece.delay.toFixed(3);
    }
    endsAt=startedAt+Math.max(...pieces.map(p=>p.delay+p.duration))+(mode==='eject'?.18:0);
    renderer ||= createWarpRenderer(field);
    if(!renderer?.prepare(pieces))field.dataset.renderer='dom';
    return pieces;
  }

  function begin(at) {
    clear(); mode = 'infall'; startedAt = at;
    fragments = capture(outgoing); absorbEnd=endsAt;
    loop.dataset.copyMotion = 'infall';
    outgoing.forEach(root => { root.inert = true; });
  }
  function eject(at) {
    mode = 'eject'; startedAt = at;
    fragments = capture(incoming);
    loop.dataset.copyMotion = 'eject';
  }
  function draw(elapsed, target, origin, radius) {
    if (!mode) return;
    const age = elapsed - startedAt, inward = mode === 'infall';
    for (const piece of fragments) {
      const p = clamp((age - (inward ? 0 : .18) - piece.delay) / piece.duration);
      const home = { x: piece.x * origin.width / piece.width, y: piece.y * origin.height / piece.height };
      const dx = target.x - home.x, dy = target.y - home.y;
      const distance = Math.max(1, Math.hypot(dx, dy)), nx = -dy / distance, ny = dx / distance;
      // A curved stream, contained between the copy and the portrait on phones too.
      const t = inward ? Math.pow(p, 2.3) : 1 - Math.pow(1 - p, 2.55);
      const u = inward ? t : 1 - t, v = 1 - u;
      const bend = Math.min(distance * .34, origin.width * .2);
      const c1x = home.x + dx * .16 + nx * bend;
      const c1y = home.y + dy * .16 + ny * bend;
      const c2x = target.x - dx * .12 - nx * bend * .5;
      const c2y = target.y - dy * .12 - ny * bend * .5;
      let x = v*v*v*home.x + 3*v*v*u*c1x + 3*v*u*u*c2x + u*u*u*target.x;
      let y = v*v*v*home.y + 3*v*v*u*c1y + 3*v*u*u*c2y + u*u*u*target.y;
      const shakeAge = age - piece.delay;
      const shake = inward && shakeAge >= 0 ? Math.sin(shakeAge * 70 + piece.seed) * Math.sin(clamp(shakeAge / .48) * Math.PI) * 2.7 : 0;
      x += shake; y += shake * .5;
      const strain = Math.sin(Math.PI * p);
      const size = inward ? Math.max(.015, Math.pow(1 - t, .65)) : .025 + .975 * t;
      const stretch = size * (1 + strain * (inward ? 1.9 : 1.3));
      const squeeze = size * (1 - strain * .55);
      const angle = Math.atan2(dy, dx), co = Math.cos(angle), si = Math.sin(angle);
      const a = stretch*co*co + squeeze*si*si, b = (stretch-squeeze)*co*si, d = stretch*si*si + squeeze*co*co;
      const twist = inward ? t*(2.65+Math.sin(piece.seed)*.5) : (1-t)*(-2.4+Math.sin(piece.seed)*.4), rc = Math.cos(twist), rs = Math.sin(twist);
      const opacity = inward ? smooth((Math.hypot(x-target.x,y-target.y)-radius*.22)/(radius*.55)) : smooth(p/.16);
      piece.px=x;piece.py=y+piece.offset;piece.opacity=opacity;
      piece.energy=Math.pow(strain,.7)*2.2;
      piece.matrix=[a*rc+b*rs,b*rc+d*rs,-a*rs+b*rc,-b*rs+d*rc];
      piece.el.style.opacity = opacity;
      piece.el.style.visibility = opacity < .001 ? 'hidden' : 'visible';
      piece.el.style.transform = `translate3d(${x}px,${y+piece.offset}px,0) matrix(${a*rc+b*rs},${b*rc+d*rs},${-a*rs+b*rc},${-b*rs+d*rc},0,0) translate(-50%,-50%)`;
    }
    renderer?.draw(origin.width,origin.height,elapsed);
  }
  function clear() {
    spriteHost.replaceChildren();renderer?.clear(); fragments = []; mode = '';endsAt=0;absorbEnd=0;
    delete loop.dataset.copyMotion;
  }
  return { begin, eject, draw, clear, get absorbEnd(){return absorbEnd;}, ready:elapsed=>mode==='eject'&&elapsed>=endsAt+.08 };
}
