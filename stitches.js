/* Coordinates in the document are normalized. The stamp grid, not a scaled
   bitmap, is re-drawn at every resolution, including transparent exports. */
window.Thread = (() => {
  let scratch;
  const images=new Map(), grids=new Map(), rect=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  function load(src){
    if(!images.has(src)){
      const im=new Image();
      const promise=new Promise((ok,fail)=>{im.onload=()=>ok(im);im.onerror=()=>fail(new Error('这张图片无法读取，请换用 PNG 或 JPG')); im.src=src});
      images.set(src,{im,promise});
    }
    return images.get(src).promise;
  }
  function sample(im,s){
    const key=[s.id,s.count,s.cut].join('/');
    if(grids.has(key))return grids.get(key);
    const r=im.naturalWidth/im.naturalHeight;
    const w=Math.max(1,Math.round(s.count*Math.min(1,r))),h=Math.max(1,Math.round(s.count/Math.max(1,r)));
    const k=6, c=rect(w*k,h*k),ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(im,0,0,c.width,c.height);
    const px=ctx.getImageData(0,0,c.width,c.height).data;
    const pts=[];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let ink=0;
      for(let j=0;j<k;j++){
        let a=((y*k+j)*c.width+x*k)*4+3;
        for(let i=0;i<k;i++,a+=4)ink+=px[a];
      }
      if(ink>=s.cut*2.55*k*k)pts.push([x+.5-w/2,y+.5-h/2]);
    }
    const g={w,h,pts};
    grids.set(key,g);if(grids.size>42)grids.delete(grids.keys().next().value);
    return g;
  }
  function shape(g,s){
    const key=s.stitch+'-'+s.weight;
    if(g.pathKey===key)return g.paths;
    const a=new Path2D(),b=new Path2D(),z=s.weight/100,r=.20+.46*z;
    for(const [x,y] of g.pts){
      switch(s.stitch){
        case 'cross': a.moveTo(x-.45,y+.45);a.lineTo(x+.45,y-.45);b.moveTo(x-.45,y-.45);b.lineTo(x+.45,y+.45);break;
        case 'plus': a.moveTo(x,y-.42);a.lineTo(x,y+.42);b.moveTo(x-.42,y);b.lineTo(x+.42,y);break;
        case 'dot': a.moveTo(x+r,y);a.arc(x,y,r,0,2*Math.PI);break;
        case 'square': a.rect(x-r,y-r,2*r,2*r);break;
      }
    }
    g.pathKey=key;return g.paths={a,b};
  }
  const rad=a=>a*Math.PI/180;
  function box(l,W,H){
    const im=images.get(l.src)?.im;
    let w=1,h=1,u=1,grid;
    if(im?.naturalWidth){
      if(l.type==='photo'){
        u=Math.max(W/im.naturalWidth,H/im.naturalHeight)*l.size/100;w=im.naturalWidth*u;h=im.naturalHeight*u;
      }else{
        grid=sample(im,l);u=Math.min(W,H)*l.size/(100*l.count);w=grid.w*u;h=grid.h*u;
      }
    }
    return {im,w,h,u,x:l.x*W,y:l.y*H,angle:rad(l.angle),grid};
  }
  function mirrors(l){
    const a=[[1,1]];
    if(l.sym==='lr'||l.sym==='both')a.push([-1,1]);
    if(l.sym==='ud'||l.sym==='both')a.push([1,-1]);
    if(l.sym==='both')a.push([-1,-1]);
    return a;
  }
  function drawStamp(ctx,l,box){
    if(l.woven)return window.Floss.draw(ctx,l,box);
    const {grid,u}=box,{a,b}=shape(grid,l);
    ctx.scale(u,u);
    let stroke=l.color;
    if(l.gradient){
      const dx=Math.cos(rad(l.direction)),dy=Math.sin(rad(l.direction)),k=(Math.abs(dx)*grid.w+Math.abs(dy)*grid.h)/2;
      stroke=ctx.createLinearGradient(-dx*k,-dy*k,dx*k,dy*k);
      stroke.addColorStop(0,l.color);stroke.addColorStop(1,l.end);
    }
    ctx.strokeStyle=stroke; ctx.fillStyle=stroke;
    if(l.stitch==='dot'||l.stitch==='square'){ctx.fill(a);return}
    ctx.lineCap='round';ctx.lineJoin='round';
    const weight=l.weight/100;
    ctx.lineWidth=weight;
    ctx.stroke(a);ctx.stroke(b);
    if(l.thread){
      const op=ctx.globalAlpha;
      ctx.lineWidth=weight*.39;
      ctx.translate(0,weight*.22);
      ctx.strokeStyle='#2b0a01';ctx.globalAlpha=op*.28;
      ctx.stroke(a);ctx.globalAlpha=op;
      ctx.translate(0,-weight*.22);ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.stroke(b);
      ctx.lineWidth=weight*.32;ctx.translate(0,-weight*.22);
      ctx.strokeStyle='#fffbec';ctx.globalAlpha=op*.33;ctx.stroke(b);ctx.globalAlpha=op;
    }
  }
  function render(canvas,doc,mode='all',active,scale=1,crop=null){
    const W=doc.w,H=doc.h;
    if(!crop&&(canvas.width!==Math.round(W*scale)||canvas.height!==Math.round(H*scale))){
      canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
    }
    const base=canvas.getContext('2d');let ctx=base;ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    const sx=crop?canvas.width/crop.w:canvas.width/W,sy=crop?canvas.height/crop.h:canvas.height/H;
    const setView=target=>target.setTransform(sx,0,0,sy,crop?-crop.x*sx:0,crop?-crop.y*sy:0);
    setView(ctx);
    if(mode==='all'||mode==='photo'){ctx.fillStyle=doc.paper;ctx.fillRect(0,0,W,H)}
    for(const l of doc.layers){
      if(!l.visible||(mode==='photo'&&l.type!=='photo')||(mode==='thread'&&l.type==='photo')||(mode==='one'&&l.uid!==active))continue;
      const z=box(l,W,H);if(!z.im?.naturalWidth)continue;
      const grouped=l.opacity<100;
      if(grouped){
        if(!scratch)scratch=rect(canvas.width,canvas.height);
        if(scratch.width!==canvas.width||scratch.height!==canvas.height){scratch.width=canvas.width;scratch.height=canvas.height}
        ctx=scratch.getContext('2d');ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);setView(ctx);
      }
      for(let [mx,my] of mirrors(l)){
        ctx.save();ctx.translate(mx<0?W:0,my<0?H:0);ctx.scale(mx,my);
        ctx.translate(z.x,z.y);ctx.rotate(z.angle);if(l.flip)ctx.scale(-1,1);
        if(l.type==='photo'){
          const b=l.border*W/900;
          if(b){ctx.fillStyle='#fff';ctx.fillRect(-z.w/2-b,-z.h/2-b,z.w+2*b,z.h+2*b)}
          if(l.bw)ctx.filter='grayscale(100%)';
          ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(z.im,-z.w/2,-z.h/2,z.w,z.h);
        }else drawStamp(ctx,l,z);
        ctx.restore();
      }
      if(grouped){ctx=base;ctx.save();ctx.resetTransform();ctx.globalAlpha=l.opacity/100;ctx.drawImage(scratch,0,0);ctx.restore()}
    }
    if(canvas.width*canvas.height>6000000&&scratch){scratch.width=scratch.height=1;scratch=null}
  }
  // The needle group stays editable in vector applications. No photo data.
  function vector(doc,active){
    const W=doc.w,H=doc.h, out=[`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`];
    for(const l of doc.layers){
      if(!l.visible||l.type!=='pattern'||(active&&l.uid!==active))continue;
      const {x,y,u,grid:g}=box(l,W,H);if(!g)continue;
      let paint=l.color;
      if(l.gradient){
        const dx=Math.cos(rad(l.direction)),dy=Math.sin(rad(l.direction)),k=(Math.abs(dx)*g.w+Math.abs(dy)*g.h)/2;
        out.push(`<defs><linearGradient id="g${l.uid}" gradientUnits="userSpaceOnUse" x1="${-dx*k}" y1="${-dy*k}" x2="${dx*k}" y2="${dy*k}"><stop stop-color="${l.color}"/><stop offset="1" stop-color="${l.end}"/></linearGradient></defs>`);
        paint=`url(#g${l.uid})`;
      }
      const filled=['dot','square'].includes(l.stitch),r=Number((.2+.46*l.weight/100).toFixed(5));
      const paths=g.pts.map(([i,j])=>{
        if(l.stitch==='dot')return `M${i-r} ${j}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
        if(l.stitch==='square')return `M${i-r} ${j-r}h${2*r}v${2*r}h${-2*r}Z`;
        if(l.stitch==='plus')return `M${i} ${j-.42}v.84M${i-.42} ${j}h.84`;
        return `M${i-.45} ${j-.45}l.9 .9m-.9 0 .9-.9`;
      }).join('');
      for(const [a,b] of mirrors(l))out.push(`<g transform="translate(${a<0?W:0} ${b<0?H:0}) scale(${a} ${b}) translate(${x} ${y}) rotate(${l.angle}) scale(${l.flip?-u:u} ${u})" opacity="${l.opacity/100}"><path stroke-linecap="round" stroke-width="${l.weight/100}" stroke="${filled?'none':paint}" fill="${filled?paint:'none'}" d="${paths}"/></g>`);
    }
    return out.join('')+'</svg>';
  }
  // Two additional locally generated backdrops for the sample switcher.
  function texture(cloud){
    let seed=452137;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const c=rect(900,1200),ctx=c.getContext('2d'),buf=ctx.createImageData(c.width,c.height),a=buf.data;
    const rand=Float32Array.from({length:256*256},rnd),sm=t=>t*t*(3-2*t);
    function noise(x,y){
      const u=x|0,v=y|0,dx=sm(x-u),dy=sm(y-v),i=(u+v*256)&65535;
      return (rand[i]*(1-dx)+rand[(i+1)&65535]*dx)*(1-dy)+(rand[(i+256)&65535]*(1-dx)+rand[(i+257)&65535]*dx)*dy;
    }
    for(let y=0,p=0;y<1200;y++)for(let x=0;x<900;x++,p+=4){
      let f=(rnd()+rnd()-1)*18;
      if(cloud){
        let n=0;for(let i=1;i<=64;i*=2)n+=noise(x*i/352+24,y*i/235+63)/i;
        const q=sm(Math.max(0,Math.min(1,(n-.86)*1.36)));
        a[p]=81+q*168+f+y*.042;a[p+1]=152+q*99+f+y*.03;a[p+2]=205+q*47+f+y*.02;
      }else{
        const q=228+f+5*Math.cos(x*1.57)+4*Math.sin(y*1.57)+9*Math.sin(x*.785)*Math.sin(y*.785)+noise(x/9,y/9)*6;
        a[p]=q+7;a[p+1]=q;a[p+2]=q-19;
      }
      a[p+3]=255;
    }
    ctx.putImageData(buf,0,0);return c.toDataURL('image/jpeg',.93);
  }
  function retain(layers){
    if(images.size<10)return;
    const keep=new Set(layers.map(l=>l.src));
    for(const key of images.keys())if(!keep.has(key))images.delete(key);
  }
  return {load,rect,box,render,mirrors,vector,texture,retain};
})();
