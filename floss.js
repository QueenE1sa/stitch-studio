/* Floss renderer. Build a few distinct tufts at the resolution of the
   thread, not the entire photo. R records diffuse light, G the fine silk
   glint. Separate dye and light so the selected colour and gradients carry
   through highlights, overlapping strands, lint and contact shadows. */
window.Floss=(()=>{
  'use strict';
  const TAU=Math.PI*2, variants=16;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const smooth=x=>x*x*(3-2*x);
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const atlasCache=new Map();
  function rng(seed){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  }
  const scratch=canvas(1,1),pen=scratch.getContext('2d',{willReadFrequently:true});
  // Work along each stitch's axis. The ends pinch down into the holes;
  // at the crossing the front thread arches and casts a deeper shadow.
  function yarn(c,n,rand,x1,y1,x2,y2,diam,loft,over,kind,depth){
    const grainRand=rng(rand()*4294967296);
    const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
    const rad=diam*.5*(.94+.12*rand()), length=len*n;
    const R=rad*n,extra=Math.ceil(R*1.95+2),w=Math.ceil(length)+2*extra,h=2*extra;
    const image=pen.createImageData(w,h),data=image.data;
    const bend=(rand()-.5)*rad*(.47+.65*loft),phase=rand()*TAU;
    const twist=clamp(len/(diam*2.35),.5,5.5)*TAU*(.94+.12*rand());
    const tone=(.955+.10*rand())*(over?1.045:.94);
    const lightX=-.55,lightY=-.83,across=lightY*Math.cos(angle)-lightX*Math.sin(angle);
    const tilt=across*.52-.16, offset=R*(-across*.245+.035);
    const px1=1/n;
    const curl=t=>Math.sin(Math.PI*t)*(bend+rad*(.054+.043*loft)*Math.sin(3*TAU*t+phase));
    for(let i=0;i<w;i++){
      const s=i+.5-extra,t=clamp(s/length),arc=Math.sin(t*Math.PI);
      const beyond=Math.max(-s,s-length,0), tip=kind==='square'?.30:kind==='dot'?.53:.74;
      const phaseAt=phase+t*twist+.09*Math.sin(t*TAU*2+phase);
      const r=R*(.94-tip*.37*(1-Math.sqrt(arc))+.085*arc+.035*Math.sin(phaseAt*2));
      const center=extra+curl(t)*n, fade=1-tip*(1-Math.pow(arc,.56));
      const L=length*.5,mid=1-Math.abs(t-.5)*2;
      const contact=kind==='cross'||kind==='plus',air=over&&contact?mid*mid:0;
      const hole=contact?Math.max(0,1-Math.abs(Math.abs(s-L)-L)/(R*1.5)):0;
      const sx=offset*(.85+air*.95), shadowR=R*(1.53+loft*.1+air*.20);
      for(let j=0;j<h;j++){
        const v=j+.5-center,idx=(j*w+i)*4;
        const sink=(v-sx)*(v-sx)+beyond*beyond;
        const shadow=smooth(clamp(1-sink/(shadowR*shadowR)))*(.265+.34*air+.09*loft);
        const occlusion=hole*.44*clamp(1-v*v/(R*R*1.8));
        const base=Math.max(shadow,occlusion);
        // The midpoint is the original shadow. Strengthen darks smoothly,
        // without clipping the soft edge or changing yarn coverage.
        const sha=depth<=0?base*(1+depth):base*(1+3.5*depth)/(1+3.5*depth*base);
        if(Math.abs(v)>r*1.25+1||beyond>r*.96+1){data[idx+3]=255*sha;continue}
        const u=clamp(v/Math.max(r,.01),-1,1);
        const p=phaseAt+Math.asin(u)*.93;
        const seam=.5+.5*Math.cos(3*p);
        const rnd=grainRand()-.5;
        const wick=r*(1-.13*seam**3+(.04+.12*loft)*rnd);
        const dist=Math.sqrt(v*v+beyond*beyond*(kind==='square'?3.9:2.35));
        const cover=clamp(wick-dist+.5);
        if(!cover){data[idx+3]=255*sha;continue}
        const z=Math.sqrt(Math.max(0,1-u*u));
        const normal=clamp(.90*z+tilt*u+.09);
        const groove=1-.246*seam**3;
        const fiber=Math.sin(16*p+1.5*Math.sin(p*3))*.055+Math.sin(29*p+Math.sin(11*p))*.047;
        const grain=(grainRand()-.5)*(.17+.14*loft);
        const diffuse=(.55+.53*normal+fiber+grain)*groove*tone*(.615+.385*fade);
        // Give the needle holes and shaded side of the twist the same control.
        // Keep the centre highlight, fur and dye independent of the shadows.
        const shade=clamp(1-normal*fade*groove+(over?0:.14));
        const light=depth<0?diffuse-depth*.68*shade*(1-diffuse):diffuse*(1-.78*depth*shade);
        const highlight=Math.max(0,1-Math.abs(u-tilt*.68-.19*Math.sin(3*p))*.99);
        const shine=(.065*normal+.262*highlight**3)*(.42+.58*(1-seam))*fade*(.84+fiber*3+grain);
        const alpha=cover+(1-cover)*sha;
        data[idx]=light*156*cover/alpha;
        data[idx+1]=shine*255*cover/alpha;
        data[idx+3]=alpha*255;
      }
    }
    if(scratch.width<w||scratch.height<h){scratch.width=Math.max(w,scratch.width);scratch.height=Math.max(h,scratch.height)}
    // Clear the filter footprint at the source edge when reusing a larger stamp.
    pen.clearRect(0,0,scratch.width,scratch.height);
    pen.putImageData(image,0,0);
    c.save();c.translate(x1,y1);c.rotate(angle);c.imageSmoothingQuality='high';
    c.drawImage(scratch,0,0,w,h,-extra/n,-extra/n,w/n,h/n);
    // Filaments follow the strand. A few short ends lift off its edges.
    c.lineCap='round';
    for(let f=0;f<6+loft*11;f++){
      const side=rand()<.5?1:-1,s=rand()*.84,t=Math.min(1,s+.08+rand()*.41);
      const u=rad*side*(.57+.42*rand()),a=u+curl(s),b=u+curl(t);
      const fly=side*rad*(.16+loft*rand()*1.02);
      c.lineWidth=Math.max(px1*.51,rad*(.020+rand()*.058));
      c.strokeStyle=rand()<.28?'#690a00':'#a34300';
      c.globalAlpha=(.27+.54*rand())*(.40+.60*loft);
      c.beginPath();c.moveTo(s*len,a);
      c.bezierCurveTo((s*.8+t*.2)*len,a+fly,(s*.2+t*.8)*len,b+fly*.8,t*len,b+(f%4===0?fly:0));c.stroke();
    }
    c.restore();
  }
  function stitch(c,n,kind,width,fluff,i,depth){
    const rand=rng(Math.imul(i+1,73856093)),jitter=()=>rand()-.5,loft=fluff/100;
    const j=.038+.087*loft;
    c.translate(jitter()*j*.56,jitter()*j*.56);
    c.rotate(jitter()*(.04+.10*loft));
    if(kind==='cross'||kind==='plus'){
      const r=kind==='cross'?.455:.428;
      const d=width*(1.13+.45*loft)*(1+jitter()*(.07+.10*loft));
      const vary=()=>j*jitter();
      if(kind==='cross'){
        yarn(c,n,rand,-r+vary(),r+vary(),r+vary(),-r+vary(),d,loft,false,kind,depth);
        yarn(c,n,rand,-r+vary(),-r+vary(),r+vary(),r+vary(),d,loft,true,kind,depth);
      }else{
        yarn(c,n,rand,vary(),-r+vary(),vary(),r+vary(),d*.86,loft,false,kind,depth);
        yarn(c,n,rand,-r+vary(),vary(),r+vary(),vary(),d*.86,loft,true,kind,depth);
      }
    }else{
      // Five adjacent satin passes for a block; rounded stacked wraps for a knot.
      const dot=kind==='dot',r=.207+.46*width,passes=dot?4:5;
      c.rotate(dot?jitter()*2.6:-.05+jitter()*.11);
      for(let k=0;k<passes;k++){
        const f=(k+.5)*2/passes-1,s=r*f;
        const a=r*(dot?Math.sqrt(1-f*f)*.87:.93);
        const d=r*(dot?.68:.49)*(1+.13*loft);
        yarn(c,n,rand,-a+jitter()*.033,s+jitter()*.027,a+jitter()*.03,s+jitter()*.028,d,loft,k<passes-1,kind,depth);
      }
    }
  }
  function atlas(l,n){
    const depth=((l.shadow??50)-50)/50;
    const key=[l.stitch,l.weight,l.loft,depth,n].join('/');
    if(atlasCache.has(key))return atlasCache.get(key);
    // Give the sampling kernel the same transparent guard area at every scale,
    // regardless of which preview the user viewed before this one.
    scratch.width=n*4+8;scratch.height=n*3+8;
    const side=2*n,src=canvas(side*4,side*4),ctx=src.getContext('2d',{willReadFrequently:true});
    for(let i=0;i<variants;i++){
      const x=i%4*side,y=(i>>2)*side;
      ctx.save();ctx.beginPath();ctx.rect(x+1,y+1,side-2,side-2);ctx.clip();
      ctx.translate(x+n,y+n);ctx.scale(n,n);
      stitch(ctx,n,l.stitch,l.weight/100,l.loft,i,depth);
      ctx.restore();
    }
    const light=ctx.getImageData(0,0,src.width,src.height).data;
    const item={key,light,side,w:src.width};
    atlasCache.set(key,item);
    if(atlasCache.size>4)atlasCache.delete(atlasCache.keys().next().value);
    return item;
  }
  const rgb=hex=>[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16));
  // Subtle colour variation is computed per stitch, at its centre.
  // Keep a bounded supply of dyed sheets shared by layers and mirrored copies.
  const dyes=new Map();
  let area=0;
  function tint(sheet,hex){
    const {light,w}=sheet;
    const key=sheet.key+'/'+hex;
    if(dyes.has(key))return dyes.get(key);
    const out=canvas(w,w),ctx=out.getContext('2d'),frame=ctx.createImageData(w,w),p=frame.data;
    const [r,g,b]=rgb(hex);
    for(let i=0;i<light.length;i+=4){
      if(!light[i+3])continue;
      const shine=light[i+1],k=light[i]/156*(1-shine/415);
      p[i]=r*k+shine;p[i+1]=g*k+shine*.982;p[i+2]=b*k+shine*.94;p[i+3]=light[i+3];
    }
    ctx.putImageData(frame,0,0);
    dyes.set(key,out);area+=w*w;
    while(area>6800000&&dyes.size>1){
      const oldest=dyes.keys().next().value;
      area-=dyes.get(oldest).width**2;dyes.delete(oldest);
    }
    return out;
  }
  function variant(i,j){
    let z=Math.imul(i+107,0x4a39b70d)^Math.imul(j+302,0x12fad5c9);
    z=Math.imul(z^(z>>>16),0x45d9f3b);return (z^(z>>>12))&15;
  }
  function draw(ctx,l,z){
    const {grid:g,u}=z;if(!g.pts.length)return;
    const m=ctx.getTransform(),step=u*Math.hypot(m.a,m.b);
    const n=step>124?126:step>70?86:step>26?64:step>9?40:28;
    const sheet=atlas(l,n),size=sheet.side;
    const ramp=[],grad=l.gradient&&l.color!==l.end;
    const start=rgb(l.color),end=rgb(l.end);
    const angle=l.direction*Math.PI/180,dx=Math.cos(angle),dy=Math.sin(angle);
    const span=Math.abs(dx)*g.w+Math.abs(dy)*g.h;
    const levels=grad?Math.min(40,Math.max(8,Math.floor(7500000/(sheet.w**2)))):1;
    ctx.scale(u,u);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    // Cull stitches outside the visible document or magnified detail.
    const inv=ctx.getTransform().inverse(),W=ctx.canvas.width,H=ctx.canvas.height;
    const left=inv.e+Math.min(0,W*inv.a)+Math.min(0,H*inv.c)-1;
    const top=inv.f+Math.min(0,W*inv.b)+Math.min(0,H*inv.d)-1;
    const right=inv.e+Math.max(0,W*inv.a)+Math.max(0,H*inv.c)+1;
    const bottom=inv.f+Math.max(0,W*inv.b)+Math.max(0,H*inv.d)+1;
    for(const [x,y] of g.pts){
      if(x<left||x>right||y<top||y>bottom)continue;
      let k=0;
      if(grad)k=Math.round(clamp(.5+(x*dx+y*dy)/span)*levels);
      if(!ramp[k]){
        const hex=grad?'#'+start.map((a,i)=>Math.round(a+(end[i]-a)*k/levels).toString(16).padStart(2,'0')).join(''):l.color;
        ramp[k]=tint(sheet,hex);
      }
      const idx=variant(Math.round(2*x),Math.round(2*y));
      ctx.drawImage(ramp[k],idx%4*size,(idx>>2)*size,size,size,x-1,y-1,2,2);
    }
  }
  return {draw};
})();
