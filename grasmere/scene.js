// 3D scene of the site: G3.init(...) once, then select/labels/zoom. Plan pixels are 0.125 m.
window.G3=(()=>{
const S=.125,CX=720,CY=930,X=x=>(x-CX)*S,Z=y=>(y-CY)*S;
let edges={},edgeM={},T,rd,scene,cam,ctl,sun,sky,hemi,wrap,o,ribbons={},pills={},boxes=[],on=true,W=0,H=0,mv,smp,acc,quad,qScene,qCam,addM,outM,n=0,N=64,moving=true,last=0,raf=0,slow=0,manual=false;
let lite=false,gone=false;let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*R();
const SITE=[[37,45],[990,110],[1070,215],[1180,357],[1400,645],[1313,1162],[1330,1822],[716,1780],[108,1790],[80,1603],[88,1450],[112,1225],[158,1165],[120,1055],[95,905],[50,720],[50,620],[50,450],[50,200]];
const EAST=[[1070,215],[1042,228],[1097,298],[1190,415],[1257,505],[1257,547],[1303,550],[1300,625],[1362,628],[1335,866],[1318,930],[1278,1155],[1265,1190],[1285,1222],[1290,1448],[1253,1450],[1250,1513],[1292,1517],[1305,1820],[1330,1822],[1313,1162],[1400,645],[1180,357]];
const inside=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const ang=u=>(o.units[u][0]>620||o.units[u][1]<500?3.4:-.8)*Math.PI/180;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
function noise(sz,lo,hi,step=1){const c=cv(sz),x=c.getContext('2d'),d=x.createImageData(sz,sz);for(let i=0;i<sz*sz;i++){const v=rr(lo,hi);d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);if(step>1){const e=cv(sz),y=e.getContext('2d');y.imageSmoothingEnabled=true;y.drawImage(c,0,0,sz/step,sz/step,0,0,sz,sz);return e}return c}
function tex(c,rx,ry){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry??rx);t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(8,rd.capabilities.getMaxAnisotropy());return t}
function pat(w,h,base,fn){const c=cv(w,h),x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,w,h);fn(x,w,h);return c}
const speck=(x,w,h,k,cols,s=2)=>{for(let i=0;i<k;i++){x.fillStyle=cols[i%cols.length];x.fillRect(R()*w,R()*h,rr(1,s),rr(1,s))}};
// ---------- ground painted once as a texture
function ground(q){
  const w=1520,h=1900,ox=60,oy=20,c=cv(w*q,h*q),x=c.getContext('2d');x.scale(q,q);x.translate(ox,oy);
  const P=(p,f)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();if(f){x.fillStyle=f;x.fill()}};
  const mk=(sz,a,b,s)=>{const p=x.createPattern(noise(sz,a,b,s),'repeat');return p};
  P(SITE,'#72706c');x.fillStyle='#72706c';x.fillRect(-60,470,130,135);
  P(EAST,'#5a7135');P([[50,340],[131,342],[122,462],[50,450]],'#5a7135');P([[50,725],[132,735],[132,905],[95,905]],'#5a7135');
  x.lineJoin='round';
  // kerbs and pavements round each block
  for(const[s,k]of[[24,'#8f8d88'],[21,'#c2bdb2']]){x.strokeStyle=k;x.lineWidth=s;for(const u in o.geo){P(o.geo[u]);x.stroke()}P(PARK);x.stroke()}
  for(const u in o.geo)P(o.geo[u],['#5f7638','#5a7135','#647a3c','#5d7337'][Math.floor(R()*4)]);
  // drives, paths and house aprons
  for(const u in o.geo){const[px,py]=o.units[u],[f,s]=o.face[u],k=u[0],D=DIM[k];x.save();P(o.geo[u]);x.lineWidth=20;x.save();x.clip();x.translate(px,py);x.rotate(ang(u)+(f<0?Math.PI:0));x.scale(s,1);
    const hw=D.w/2/S,hd=D.d/2/S,cw=D.c/S;x.fillStyle='#bdb8ad';x.fillRect(-hw-7,-hd-9,hw*2+14,hd*2+17);
    const g=x.createLinearGradient(0,hd,0,hd+60);g.addColorStop(0,'#aeaaa2');g.addColorStop(1,'#b9b5ac');x.fillStyle=g;x.fillRect(hw-cw,hd-34,cw,120);
    x.strokeStyle='#8e8a82';x.lineWidth=.7;for(let i=1;i<9;i++){x.beginPath();x.moveTo(hw-cw,hd-34+i*13);x.lineTo(hw,hd-34+i*13);x.stroke()}x.beginPath();x.moveTo(hw-cw/2,hd-34);x.lineTo(hw-cw/2,hd+90);x.stroke();
    x.fillStyle='#c8c2b5';for(let i=0;i<4;i++)x.fillRect(hw-cw-15,hd+10+i*9,12,6);x.restore();
    x.restore()}
  // drive aprons across the pavement
  for(const u in o.geo){const[px,py]=o.units[u],[f,s]=o.face[u],D=DIM[u[0]],p=o.geo[u];const a=ang(u)+(f<0?Math.PI:0),cx=(D.w/2-D.c/2)/S*s;let t=20;while(t<120&&inside(p,px+cx*Math.cos(a)-t*Math.sin(a),py+cx*Math.sin(a)+t*Math.cos(a)))t++;x.save();x.translate(px,py);x.rotate(a);x.fillStyle='#a9a59d';x.fillRect(cx-D.c/2/S,t-1,D.c/S,13);x.restore()}
  // shared park
  P(PARK,'#617a3a');x.fillStyle='#b9b4a8';x.fillRect(52,600,435,40);P([[52,612],[330,592],[487,583],[487,638],[270,640],[262,782],[52,782]],'#bdb8ac');
  x.fillStyle='#77787a';x.fillRect(330,592,140,44);x.strokeStyle='#eee';x.lineWidth=1.6;for(let i=0;i<=7;i++){x.beginPath();x.moveTo(330+i*20,594);x.lineTo(330+i*20,634);x.stroke()}
  x.fillStyle='#c9b79a';x.fillRect(268,646,172,112);x.strokeStyle='#a8957a';x.lineWidth=.6;for(let i=0;i<22;i++){x.beginPath();x.moveTo(268,646+i*5.1);x.lineTo(440,646+i*5.1);x.stroke()}
  x.strokeStyle='#cfc8b8';x.lineWidth=11;x.beginPath();x.moveTo(440,700);x.bezierCurveTo(560,640,640,700,618,770);x.bezierCurveTo(600,810,380,820,270,790);x.stroke();
  // round plaza and gate paving
  for(const[cx,cy,r]of[[612,542,70],[0,530,72]]){for(let i=0;i<11;i++){x.beginPath();x.arc(cx,cy,r*(1-i/11),0,7);x.fillStyle=i%2?'#a58f78':'#c3b39c';x.fill()}x.strokeStyle='#8b7864';x.lineWidth=.7;for(let i=0;i<28;i++){const a=i*Math.PI/14;x.beginPath();x.moveTo(cx+18*Math.cos(a),cy+18*Math.sin(a));x.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));x.stroke()}}
  x.globalCompositeOperation='source-atop';
  // joints, wear and grain
  x.globalAlpha=.2;x.fillStyle=mk(256,70,185,6);x.fillRect(-60,-20,w,h);
  x.globalAlpha=.16;x.setTransform(1,0,0,1,0,0);x.fillStyle=mk(256,40,215,1);x.fillRect(0,0,c.width,c.height);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;
  const m=new T.Mesh(new T.PlaneGeometry(w*S,h*S),new T.MeshStandardMaterial({map:t,roughness:.93,alphaTest:.5}));m.rotation.x=-Math.PI/2;m.position.set(X(-ox+w/2),.03,Z(-oy+h/2));m.receiveShadow=true;scene.add(m)}
const PARK=[[52,612],[250,600],[485,583],[540,588],[590,612],[620,655],[640,740],[655,815],[645,828],[132,838],[132,735],[52,725]];
// ---------- geometry builder: quads collected per material, metres as UV
function Kit(){const g={};const put=(m,pts,nm)=>{const a=g[m]??={p:[],n:[],u:[]};for(let i=1;i<pts.length-1;i++)for(const q of[pts[0],pts[i],pts[i+1]]){a.p.push(...q);a.n.push(...nm);const ax=Math.abs(nm[0]),ay=Math.abs(nm[1]),az=Math.abs(nm[2]);ay>=ax&&ay>=az?a.u.push(q[0],q[2]):ax>az?a.u.push(q[2],q[1]):a.u.push(q[0],q[1])}};
  const face=(m,p)=>{const a=p[0],b=p[1],c=p[2],u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]);let q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...q)||1;put(m,p,q.map(i=>i/l))};
  const k={g,face,
    // box from base centre; hb/hf raise the back/front top edge for a sloping top
    box(m,x,y,z,w,h,d,hb=0,hf=0,top=m){const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,tb=y+h+hb,tf=y+h+hf;
      face(m,[[a,y,e],[b,y,e],[b,tf,e],[a,tf,e]]);face(m,[[b,y,c],[a,y,c],[a,tb,c],[b,tb,c]]);face(m,[[b,y,e],[b,y,c],[b,tb,c],[b,tf,e]]);face(m,[[a,y,c],[a,y,e],[a,tf,e],[a,tb,c]]);face(top,[[a,tf,e],[b,tf,e],[b,tb,c],[a,tb,c]]);face(m,[[a,y,c],[b,y,c],[b,y,e],[a,y,e]]);return k},
    slab(m,x,y,z,w,t,d,sb,sf,top){const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;face(m,[[a,y+sf,e],[b,y+sf,e],[b,y+sf+t,e],[a,y+sf+t,e]]);face(m,[[b,y+sb,c],[a,y+sb,c],[a,y+sb+t,c],[b,y+sb+t,c]]);face(m,[[b,y+sf,e],[b,y+sb,c],[b,y+sb+t,c],[b,y+sf+t,e]]);face(m,[[a,y+sb,c],[a,y+sf,e],[a,y+sf+t,e],[a,y+sb+t,c]]);face(top,[[a,y+sf+t,e],[b,y+sf+t,e],[b,y+sb+t,c],[a,y+sb+t,c]]);face(m,[[a,y+sb,c],[b,y+sb,c],[b,y+sf,e],[a,y+sf,e]]);return k},
    prof(m,pts,w,x=0){const a=pts.map(([z,y])=>[x+w/2,y,z]),b=pts.map(([z,y])=>[x-w/2,y,z]),n=pts.length;const tri=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[]);for(const t of tri){const q=t.map(i=>a[i]);let A=(q[1][2]-q[0][2])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][2]-q[0][2]);face(m,A<0?q:[q[0],q[2],q[1]]);const r=t.map(i=>b[i]);face(m,A<0?[r[0],r[2],r[1]]:r)}for(let i=0;i<n;i++){const j=(i+1)%n;face(m,[a[i],a[j],b[j],b[i]])}return k},
    cyl(m,x,y,z,r,h,s=10,ax=0){for(let i=0;i<s;i++){const p=i/s*6.2832,q=(i+1)/s*6.2832,f=(t,v)=>ax?[x+v,y+r*Math.sin(t),z+r*Math.cos(t)]:[x+r*Math.sin(t),y+v,z+r*Math.cos(t)];ax?(face(m,[f(p,0),f(p,h),f(q,h),f(q,0)]),face(m,[f(p,0),f(q,0),[x,y,z]]),face(m,[f(q,h),f(p,h),[x+h,y,z]])):(face(m,[f(p,0),f(q,0),f(q,h),f(p,h)]),face(m,[f(p,h),f(q,h),[x,y+h,z]]))}return k},
    win(m,x,y,z,w,h,f='z',s=1,parts=2){ // framed glazing on a wall plane
      const B=(mt,dx,dy,ww,hh,t)=>f==='z'?k.box(mt,x+dx,y+dy,z+s*t/2,ww,hh,t):k.box(mt,x+s*t/2,y+dy,z+dx,t,hh,ww);
      B('frame',0,0,w,h,.06);for(let i=0;i<parts;i++){const g=(w-.08)/parts;B(m,-w/2+.04+g*(i+.5),.06,g-.07,h-.12,.085)}return k},
    build(flip){const out={};for(const m in g){const b=new T.BufferGeometry(),p=new Float32Array(g[m].p),nn=new Float32Array(g[m].n);if(flip){for(let i=0;i<p.length;i+=3){p[i]*=-1;nn[i]*=-1}for(let i=0;i<p.length;i+=9)for(let j=0;j<3;j++){const a=p[i+3+j];p[i+3+j]=p[i+6+j];p[i+6+j]=a;const c=nn[i+3+j];nn[i+3+j]=nn[i+6+j];nn[i+6+j]=c}}
      b.setAttribute('position',new T.BufferAttribute(p,3));b.setAttribute('normal',new T.BufferAttribute(nn,3));const uv=new Float32Array(g[m].u);if(flip)for(let i=0;i<uv.length;i+=6)for(let j=0;j<2;j++){const a=uv[i+2+j];uv[i+2+j]=uv[i+4+j];uv[i+4+j]=a}b.setAttribute('uv',new T.BufferAttribute(uv,2));out[m]=b}return out}};return k}
// ---------- houses: two storeys, carport inside the footprint, low metal roof (as in the drawing and BOQ)
const DIM={B:{w:11.6,d:8.2,c:5.4},M:{w:13,d:8.4,c:5.6},V:{w:14,d:9,c:5.6,wing:2.6}};
function house(t){const{w,d,c,wing}=DIM[t],k=Kit(),L=-w/2,Rr=w/2,f=d/2,lw=w-c,lx=L+lw/2,cx=Rr-c/2,bd=d*.42,g=.3;
  k.box('conc',0,0,0,w+.1,g,d);
  const fl=f-1;                                         // living front wall sits behind a terrace
  k.box('wall',lx,g,(-f+fl)/2,lw,2.9,fl+f);k.box('wall',cx,g,-f+bd/2,c,2.9,bd);
  k.box('wall',Rr-.18,g,f-.5,.36,2.9,.6);k.box('wall',Rr-.06,g,.2,.12,1.1,d*.4);
  k.box('trim',cx,g+2.9,0,c+.1,.32,d+.3);k.box('trim',lx,g+2.9,.1,lw+.1,.32,d+.2);
  k.win('glass',lx-.3,g+.05,fl,lw-1.5,2.5,'z',1,t==='B'?3:4);
  k.box('wood',cx-c/2+.75,g,-f+bd+.03,1,2.3,.08);k.box('wood',cx+.9,g,-f+bd+.03,1.7,2.2,.07);k.box('lamp',cx,g+2.86,.8,.5,.05,.5);
  k.win('glass',L,g+1,-1.2,1.6,1.3,'x',-1,2);k.win('glass',lx-1,g+1.1,-f,1.6,1.1,'z',-1,2);k.win('glass',cx,g+1,-f,1.8,1.2,'z',-1,2);
  const y=g+3.22,ha=2.75,hb=3.05,af=fl-.25,bf=f+.35;
  // left upper block with balcony
  k.box('wall',lx,y,(-f+af)/2,lw,ha,af+f,0,.55);k.win('glass',lx-.2,y+.04,af,Math.min(lw-1.6,3.6),2.25,'z',1,3);
  k.box('glassR',lx,y+.05,f+.05,lw-.1,.95,.03);k.box('frame',lx,y+1,f+.05,lw-.06,.05,.06);k.box('trim',L+.09,y,(af+f)/2,.18,ha+.4,f-af+.1);
  k.slab('fascia',lx-.12,y+ha,(af-f)/2+.45,lw+.75,.24,af+f+1.7,-.06,.67,'roof');
  // right upper block in decorative tile, over the carport
  k.box('wall',cx,y,(-f+bf)/2,c,hb,bf+f,.5,0);k.box('clad',cx,y+.02,bf+.02,c+.04,hb,.1);k.box('clad',Rr+.02,y+.02,bf-1.1,.08,hb,2.3);
  k.box('frame',cx+.3,y+.75,bf+.12,2.9,1.75,.32);k.win('glass',cx+.3,y+.85,bf+.24,2.65,1.55,'z',1,3);
  k.slab('fascia',cx+.12,y+hb,(bf-f)/2+.1,c+.7,.24,bf+f+1.3,.55,-.05,'roof');
  k.win('glass',Rr,y+.9,-1.6,1.5,1.3,'x',1,2);k.win('glass',L,y+.9,-1.4,1.5,1.3,'x',-1,2);k.win('glass',lx-1,y+.9,-f,1.7,1.3,'z',-1,2);k.win('glass',cx,y+.9,-f,1.7,1.3,'z',-1,2);k.win('glass',lx+lw/2-.7,y+.2,-f,.7,2.2,'z',-1,1);
  if(wing){const x=L-wing/2;k.box('wall',x,0,-f+2.7,wing,3.2,5.4);k.box('trim',x-.05,3.2,-f+2.7,wing+.2,.3,5.6);k.box('wall',x,3.5,-f+2.5,wing,2.5,5,0,.35);k.slab('fascia',x-.1,6,-f+2.6,wing+.5,.22,5.9,-.05,.42,'roof');k.win('glass',x,.9,-f+5.4,1.6,1.7,'z',1,2);k.win('glass',x,4.3,-f+5,1.6,1.4,'z',1,2);k.win('glass',L-wing,1.2,-f+2.4,1.5,1.2,'x',-1,2)}
  for(const z of[-f+.5,-f+1.5])k.box('ac',L-.55-(wing||0),.25,z,.35,.7,.85);k.cyl('ac',Rr-.9,0,-f-.75,.45,1.6,12);
  return k}
function car(){const k=Kit();k.prof('paint',[[-2.2,.38],[2.2,.38],[2.28,.62],[2.2,.86],[1.15,.98],[-1.95,1.02],[-2.25,.85]],1.78);k.prof('glass',[[-1.85,1],[1.12,.97],[.35,1.46],[-1.35,1.48]],1.56);k.prof('paint',[[-1.38,1.46],[.38,1.44],[.2,1.5],[-1.2,1.52]],1.5);for(const z of[-1.4,1.4])for(const x of[-.92,.7])k.cyl('tyre',x,.33,z,.33,.22,14,1);k.box('lamp',-.6,.62,2.2,.35,.14,.06);k.box('lamp',.6,.62,2.2,.35,.14,.06);return k}
function mats(){const M=(c,r,x)=>new T.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.35,...x});
  const roof=pat(128,128,'#5b6166',(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle='#7d8489';x.fillRect(i*32,0,3,h);x.fillStyle='#3f4448';x.fillRect(i*32+3,0,3,h);x.fillStyle='#646a6f';x.fillRect(i*32+16,0,1,h)}});
  const clad=pat(256,256,'#c9b393',(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){const v=rr(-12,12);x.fillStyle=`rgb(${203+v},${182+v},${150+v})`;x.fillRect(j*128+(i%2)*64,i*32,128,32)}speck(x,w,h,1500,['#bda684','#dcc8a8'],2);x.fillStyle='#a08c6e';for(let i=0;i<8;i++){x.fillRect(0,i*32,w,1.5);for(let j=0;j<2;j++)x.fillRect(j*128+(i%2)*64,i*32,1.5,32)}});
  const wood=pat(128,128,'#7a5233',(x,w,h)=>{for(let i=0;i<8;i++){const v=rr(-14,14);x.fillStyle=`rgb(${122+v},${82+v*.8},${50+v*.6})`;x.fillRect(i*16,0,15,h)}});
  const wall=pat(256,256,'#efece4',(x,w,h)=>speck(x,w,h,2500,['#eae6dd','#f4f1ea'],3));
  return{wall:M('#fff',.9,{map:tex(wall,.25)}),trim:M('#d9d5cb',.85),conc:M('#aba69c',.95),fascia:M('#4a4e51',.6),roof:M('#fff',.42,{map:tex(roof,.76,.76),metalness:.35,envMapIntensity:.8}),clad:M('#fff',.7,{map:tex(clad,.42)}),wood:M('#fff',.6,{map:tex(wood,.7)}),
    frame:M('#24282a',.5),glass:M('#4a5b66',.05,{metalness:.55,envMapIntensity:1.25}),glassR:M('#9fc0c8',.08,{transparent:true,opacity:.35,envMapIntensity:1.2}),ac:M('#c4c5c2',.7),lamp:M('#fff3d8',.4,{emissive:'#ffe7b8',emissiveIntensity:.5}),paint:M('#fff',.25,{metalness:.35,envMapIntensity:1}),tyre:M('#1b1b1c',.9),water:M('#2aa3bd',.05,{metalness:.1,envMapIntensity:1.6}),hedge:M('#fff',1,{map:tex(pat(128,128,'#3a4f27',(x,w,h)=>speck(x,w,h,1400,['#48602f','#31451f','#566d38','#283a19'],7)),.8)}),bark:M('#5d4a39',1),linen:M('#f2efe8',.9)}}
const m4=(x,y,z,r=0,s=1,sy=s)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(s,sy,s));
function inst(geos,M,list,cols){for(const k in geos){const i=new T.InstancedMesh(geos[k],M[k],list.length);list.forEach((m,j)=>{i.setMatrixAt(j,m);if(cols&&k==='paint')i.setColorAt(j,cols[j])});i.castShadow=k!=='glassR';i.receiveShadow=true;i.frustumCulled=false;scene.add(i)}}
function trees(M,list){ // leaf cards lit as a rounded crown
  const c=cv(128),x=c.getContext('2d');for(let i=0;i<95;i++){const a=R()*6.28,q=Math.sqrt(R())*54,g=rr(.75,1.15);x.save();x.translate(64+q*Math.cos(a),64+q*Math.sin(a));x.rotate(R()*6.28);x.fillStyle=`rgb(${98*g},${116*g},${66*g})`;x.beginPath();x.ellipse(0,0,rr(5,9),rr(2.5,4.5),0,0,7);x.fill();x.restore()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const lm=new T.MeshStandardMaterial({map:t,alphaTest:.45,side:T.DoubleSide,roughness:1,envMapIntensity:.2});
  lm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
  for(let v=0;v<3;v++){const p=[],nm=[],uv=[],V=new T.Vector3(),q=new T.Quaternion(),E=new T.Euler();const bl=[[0,.1,0,.72]];for(let i=0;i<7;i++){const a=i/7*6.28+v;bl.push([Math.cos(a)*rr(.38,.56),rr(-.3,.45),Math.sin(a)*rr(.38,.56),rr(.38,.52)])}
    for(const[bx,by,bz,br]of bl)for(let i=0;i<20;i++){V.set(rr(-1,1),rr(-.8,1),rr(-1,1)).normalize();const cx=bx+V.x*br*.85,cy=by+V.y*br*.8,cz=bz+V.z*br*.85,N0=new T.Vector3(cx,cy+.35,cz).normalize().lerp(V,.45).normalize(),s=rr(.2,.32);E.set(R()*6.28,R()*6.28,R()*6.28);q.setFromEuler(E);const pt=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>new T.Vector3(a*s,b*s,0).applyQuaternion(q).add(new T.Vector3(cx,cy,cz)));for(const j of[0,1,2,0,2,3]){p.push(pt[j].x,pt[j].y,pt[j].z);nm.push(N0.x,N0.y,N0.z);uv.push(j===1||j===2?1:0,j>1?1:0)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const L=list.filter((_,i)=>i%3===v),I=new T.InstancedMesh(g,lm,L.length),B=new T.InstancedMesh(new T.CylinderGeometry(.05,.085,1,6),M.bark,L.length),C=new T.Color();
    L.forEach(([a,b,r],i)=>{const h=r*rr(.95,1.35);I.setMatrixAt(i,m4(a,h+r*.62,b,R()*6.28,r,r*rr(.85,1.05)));B.setMatrixAt(i,m4(a,h*.55,b,0,r*.95,h*1.15));I.setColorAt(i,C.setHSL(rr(.17,.27),rr(.25,.5),rr(.78,.95)))});
    for(const k of[I,B]){k.castShadow=k.receiveShadow=true;k.frustumCulled=false;scene.add(k)}}}
function world(){
  const M=mats(),grass=tex(pat(512,512,'#5d6f3a',(x,w,h)=>{x.globalAlpha=.35;x.drawImage(noise(256,90,150,8),0,0,w,h);x.globalAlpha=.5;speck(x,w,h,9000,['#526434','#6b7d46','#485a2c','#77854f'],4)}),46);
  const land=new T.Mesh(new T.CircleGeometry(700,48),new T.MeshStandardMaterial({map:grass,roughness:1,envMapIntensity:.2}));land.geometry.attributes.uv.needsUpdate=true;land.rotation.x=-Math.PI/2;land.position.y=-.02;land.receiveShadow=true;scene.add(land);
  // public road outside the gate
  const rt=tex(pat(256,256,'#5b5c5d',(x,w,h)=>{speck(x,w,h,3500,['#535455','#646566','#4e4f50'],3);x.fillStyle='#e8e4d6';x.fillRect(16,0,5,h);x.fillRect(235,0,5,h);x.fillStyle='#dcb64a';x.fillRect(126,0,5,h*.55)}),1,110),road=new T.Mesh(new T.PlaneGeometry(10,1100),new T.MeshStandardMaterial({map:rt,roughness:.95}));road.rotation.x=-Math.PI/2;road.position.set(X(-105),.02,0);road.receiveShadow=true;scene.add(road);
  ground(Math.min(2,rd.capabilities.maxTextureSize/1950,innerWidth<900?1.4:2.1));
  const cars=[],cc=[],col=['#e9e9e7','#d9dadb','#2a2d31','#7d8389','#8c1f1f','#1f3d63','#b9bcc0'],tr=[],addCar=(x,z,r)=>{cars.push(m4(x,.32,z,r));cc.push(new T.Color(col[Math.floor(R()*col.length)]))};
  const by={},wk=Kit();
  const seg=(m,a,b,h,t,y=0)=>{const dx=X(b[0])-X(a[0]),dz=Z(b[1])-Z(a[1]),l=Math.hypot(dx,dz),nx=-dz/l*t/2,nz=dx/l*t/2,p=[[X(a[0])+nx,Z(a[1])+nz],[X(b[0])+nx,Z(b[1])+nz],[X(b[0])-nx,Z(b[1])-nz],[X(a[0])-nx,Z(a[1])-nz]],q=(i,yy)=>[p[i][0],yy,p[i][1]];for(let i=0;i<4;i++){const j=(i+1)%4;wk.face(m,[q(i,y),q(j,y),q(j,y+h),q(i,y+h)])}wk.face(m,[0,1,2,3].map(i=>q(i,y+h)))};
  const free=(u,x,y,r)=>{const[px,py]=o.units[u],[f,s]=o.face[u],D=DIM[u[0]],a=-(ang(u)+(f<0?Math.PI:0)),dx=x-px,dy=y-py,lx=(dx*Math.cos(a)-dy*Math.sin(a))*S*s,lz=(dx*Math.sin(a)+dy*Math.cos(a))*S;const wl=D.w/2+(D.wing||0);return!(lx>-wl-r&&lx<D.w/2+r&&Math.abs(lz)<D.d/2+r+.6)&&!(lz>0&&lx>D.w/2-D.c-r*.5&&lx<D.w/2+r*.5)};
  for(const u in o.units){const[px,py]=o.units[u],[f,s]=o.face[u],D=DIM[u[0]],r=-ang(u)+(f<0?Math.PI:0),p=o.geo[u];
    (by[u[0]+s]??=[]).push(m4(X(px),.05,Z(py),r));boxes.push([u,X(px),Z(py),r,D.w/2+(D.wing||0)*.6,D.d/2+.6]);
    if(R()<.62){const lx=(D.w/2-D.c/2+rr(-.9,.9))*s,lz=rr(1,2);addCar(X(px)+lx*Math.cos(r)+lz*Math.sin(r),Z(py)-lx*Math.sin(r)+lz*Math.cos(r),r+(R()<.5?Math.PI:0))}
    // garden walls: every edge except the one on the road
    const cw=p.reduce((a,[x1,y1],i)=>{const[x2,y2]=p[(i+1)%p.length];return a+x1*y2-x2*y1},0)>0?1:-1,fx=-Math.sin(ang(u))*f,fy=Math.cos(ang(u))*f;
    p.forEach((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<10)return;const nx=dy/l*cw,ny=-dx/l*cw,off=2.4,A=[a[0]+nx*off,a[1]+ny*off],B=[b[0]+nx*off,b[1]+ny*off];
      if(nx*fx+ny*fy>.6){const q=Math.max(1,Math.round(l/7));for(let j=0;j<q;j++){const t0=j/q,t1=(j+1)/q,m=(t0+t1)/2,mx=a[0]+dx*m-nx*5,my=a[1]+dy*m-ny*5;if(free(u,mx,my,.4))seg('hedge',[a[0]+dx*t0-nx*5,a[1]+dy*t0-ny*5],[a[0]+dx*t1-nx*5,a[1]+dy*t1-ny*5],.75,.7)}return}
      seg('wall',A,B,1.35,.14);seg('trim',A,B,.07,.24,1.35)});
    let k=0;const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);for(let i=0;i<110&&k<4;i++){const x=rr(Math.min(...xs),Math.max(...xs)),y=rr(Math.min(...ys),Math.max(...ys)),q=k>1?rr(.75,1.15):rr(1.5,2.2),e=q/S*.75;if([[0,0],[e,0],[-e,0],[0,e],[0,-e]].every(([a,b])=>inside(p,x+a,y+b))&&free(u,x,y,q*.8)){tr.push([X(x),Z(y),q]);k++}}
    // ribbon used to mark the chosen plot
    const sh=new T.Shape(p.map(q=>new T.Vector2(X(q[0]),-Z(q[1])))),cx0=xs.reduce((a,b)=>a+b)/p.length,cy0=ys.reduce((a,b)=>a+b)/p.length,hole=new T.Path(p.map(([x,y])=>{const l=Math.hypot(x-cx0,y-cy0),q=1-13/l;return new T.Vector2(X(cx0+(x-cx0)*q),-Z(cy0+(y-cy0)*q))}));sh.holes=[hole];
    const rb=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false}),RB);rb.rotation.x=-Math.PI/2;rb.position.y=.1;rb.visible=false;scene.add(rb);ribbons[u]=rb;
    const s2=sh.clone();s2.holes=[new T.Path(p.map(([x,y])=>{const l=Math.hypot(x-cx0,y-cy0),q=1-7/l;return new T.Vector2(X(cx0+(x-cx0)*q),-Z(cy0+(y-cy0)*q))}))];const ed=new T.Mesh(new T.ExtrudeGeometry(s2,{depth:1.45,bevelEnabled:false}),RB);ed.rotation.x=-Math.PI/2;ed.position.y=.06;ed.visible=false;scene.add(ed);edges[u]=ed}
  for(const k in by)inst(house(k[0]).build(k.slice(1)==='-1'),M,by[k]);
  // boundary wall, gate, clubhouse
  SITE.forEach((a,i)=>{const b=SITE[(i+1)%SITE.length];if(a[0]===50&&a[1]===620)return;seg('wall',a,b,2.1,.2);seg('trim',a,b,.1,.34,2.1)});
  const bx=(m,x0,y0,x1,y1,h,y=0)=>wk.box(m,X((x0+x1)/2),y,Z((y0+y1)/2),(x1-x0)*S,h,(y1-y0)*S);
  bx('clad',62,430,100,462,6.2);bx('wood',72,515,94,548,3.2);bx('clad',62,602,96,632,6.2);bx('fascia',56,424,106,638,.5,5.9);bx('trim',58,426,104,636,.12,6.4);bx('glass',70,517,96,546,1.3,1.1);
  bx('conc',88,612,262,776,.35);bx('wall',110,650,186,768,3.8);bx('wall',186,700,254,768,3.8);bx('glass',186,640,254,702,3.4,.3);bx('frame',185,640,255,642,3.4,.3);for(let i=0;i<=7;i++){bx('frame',186+i*9.7-.7,639,186+i*9.7+.7,641,3.4,.3);bx('frame',253.4,641+i*8.6,255,642+i*8.6,3.4,.3)}
  bx('fascia',98,628,282,776,.35,4.1);bx('roof',102,632,278,772,.1,4.45);bx('wall',118,660,186,764,3,4.5);bx('glass',185.5,668,187.5,756,2.2,4.8);bx('fascia',108,650,204,772,.35,7.5);bx('roof',112,654,200,768,.08,7.85);bx('wood',108.5,662,110.5,760,3.2,.4);for(const y of[650,700,768])bx('frame',276,y,279,y+3,3.8,.3);
  for(let i=0;i<9;i++)bx('ac',122+i%3*8,740-Math.floor(i/3)*9,127+i%3*8,746-Math.floor(i/3)*9,.7,7.95);
  bx('trim',299,667,415,735,.16);bx('water',302,670,412,732,.12,.08);
  for(let i=0;i<6;i++){const x=308+i*18;bx('linen',x,742,x+5,756,.4,.05);if(i%2){wk.cyl('frame',X(x+9),0,Z(748),.05,2.4,6);const c=[X(x+9),2.9,Z(748)];for(let j=0;j<8;j++){const a=j*.7854,b=a+.7854,P=t=>[c[0]+1.5*Math.sin(t),2.3,c[2]+1.5*Math.cos(t)];wk.face('linen',[P(a),P(b),c]);wk.face('linen',[P(b),P(a),c])}}}
  bx('hedge',268,760,440,766,1.1);bx('hedge',441,650,447,692,1.1);bx('hedge',441,712,447,766,1.1);
  for(let i=0;i<7;i++)if(i%3!==1)addCar(X(340+i*20),Z(614),R()<.5?0:Math.PI);
  addCar(X(690),Z(560),1.5);addCar(X(700),Z(1170),1.62);addCar(X(690),Z(1455),0);addCar(X(-93),Z(700),Math.PI);addCar(X(-118),Z(300),0);addCar(X(-93),Z(1300),Math.PI);
  wk.cyl('trim',X(612),0,Z(542),3.1,.55,28);wk.cyl('hedge',X(612),.5,Z(542),2.7,.35,24);tr.push([X(612),Z(542),3.2]);
  // lamp posts
  for(const u in o.units){if(R()<.55)continue;const p=o.geo[u],[f]=o.face[u];let b=p[0],m=-1e9;for(const q of p){const v=q[1]*f+q[0]*.05;if(v>m){m=v;b=q}}const x=X(b[0]),z=Z(b[1]+f*8);wk.cyl('frame',x,0,z,.06,5,6);wk.box('frame',x,5,z+f*.5,.12,.08,1.3);wk.box('lamp',x,4.94,z+f*.9,.2,.05,.45)}
  inst(wk.build(),M,[m4(0,0,0)]);inst(car().build(),M,cars,cc);
  // planting
  for(let i=0;i<900&&tr.length<9999;i++){const x=rr(150,650),y=rr(640,835);if(i<140&&inside(PARK,x,y)&&!(x<455&&y<790)&&Math.hypot(x-560,y-725)>25)tr.push([X(x),Z(y),rr(1.4,2.7)])}
  for(let i=0;i<700;i++){const x=rr(1040,1400),y=rr(215,1820);if(i<260&&inside(EAST,x,y)&&inside(EAST,x-10,y))tr.push([X(x),Z(y),rr(1.2,2.1)])}
  for(const[x,y]of[[70,380],[100,420],[75,780],[110,800],[90,850],[112,885]])tr.push([X(x),Z(y),rr(1.6,2.4)]);
  for(let i=0;i<(innerWidth<900?1100:2600);i++){const a=R()*6.28,q=110+Math.pow(R(),1.5)*420,x=q*Math.cos(a),z=q*Math.sin(a),px=x/S+CX,py=z/S+CY;if(inside(SITE,px,py)||SITE.some(([a,b],j)=>{const[c,d]=SITE[(j+1)%SITE.length],l=(c-a)**2+(d-b)**2,t=Math.max(0,Math.min(1,((px-a)*(c-a)+(py-b)*(d-b))/l));return Math.hypot(px-a-t*(c-a),py-b-t*(d-b))<34})||Math.abs(px+105)<75||px<45&&px>-180&&py>440&&py<640||Math.sin(x*.021+2)*Math.cos(z*.017)<-.45&&R()<.9)continue;tr.push([x,z,rr(2.4,4.6)])}
  for(let y=-900;y<2800;y+=95)if(y<420||y>650)tr.push([X(-168)+rr(-.5,.5),Z(y+rr(-9,9)),rr(2.2,3)]);
  trees(M,tr)}
let RB,scopeCv,scopeU,scopeKey='';
// grey everything outside the chosen contractor's plots: each fragment looks its ground position up in a mask
function chunks(){const C=T.ShaderChunk;C.fog_pars_vertex+='\n#ifdef USE_FOG\nvarying vec2 vPlan;\n#endif';C.fog_vertex+=`
#ifdef USE_FOG
vec4 pw=vec4(transformed,1.);
#ifdef USE_INSTANCING
pw=instanceMatrix*pw;
#endif
vPlan=(modelMatrix*pw).xz;
#endif`;C.fog_pars_fragment+='\n#ifdef USE_FOG\nvarying vec2 vPlan;uniform sampler2D scopeT;uniform float scopeA;\n#endif';C.fog_fragment+=`
#ifdef USE_FOG
{vec2 q=vec2(vPlan.x+90.,116.25-vPlan.y)/vec2(180.,232.5);float o=scopeA;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec3 k=pow(texture2D(scopeT,q).rgb,vec3(2.2));float m=max(k.r,max(k.g,k.b)),w=min(k.r,min(k.g,k.b)),i=smoothstep(.05,.2,m);o*=1.-i;float y=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,k*(.34+y*1.75)+y*.1,i*smoothstep(.02,.2,m-w)*.8);}float l=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(mix(l,.3,.22)),o);}
#endif`}
function scopeInit(){scopeCv=cv(1440,1860);const t=new T.CanvasTexture(scopeCv);t.generateMipmaps=false;t.minFilter=T.LinearFilter;scopeU={scopeT:{value:t},scopeA:{value:0}};const seen=new Set;scene.traverse(x=>{const m=x.material;if(!m||seen.has(m))return;seen.add(m);const old=m.onBeforeCompile,leaf=m.side===T.DoubleSide;m.customProgramCacheKey=()=>leaf?'leaf':'std';m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);Object.assign(s.uniforms,scopeU)}})}
function light(){
  sun=new T.DirectionalLight('#ffe9c8',3.7);sky=new T.DirectionalLight('#cfe0f6',0);const sz=innerWidth<900||lite?2048:4096;
  for(const l of[sun,sky]){l.castShadow=true;l.shadow.mapSize.set(l===sun?sz:2048,l===sun?sz:2048);const c=l.shadow.camera;c.left=c.bottom=-150;c.right=c.top=150;c.near=1;c.far=700;l.shadow.bias=-.0004;l.shadow.normalBias=.06;scene.add(l,l.target)}
  hemi=new T.HemisphereLight('#cfe0f6','#7d7a58',.95);scene.add(hemi);aim()}
const SUN=[-.72,.6,.36];
function aim(j){const k=j?.022:0,g=()=>(Math.random()-.5)*2*k;sun.position.set(SUN[0]+g(),SUN[1]+g(),SUN[2]+g()).normalize().multiplyScalar(300);sun.target.position.set(0,0,0);
  if(j){const y=.14+.86*halton(j,2),a=6.2832*halton(j,3),q=Math.sqrt(1-y*y);sky.position.set(q*Math.cos(a)*300,y*300,q*Math.sin(a)*300)}sky.intensity=j?.95:0;sky.castShadow=!!j;hemi.intensity=j?.16:.62;rd.shadowMap.needsUpdate=true}
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
function env(){const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(50,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y;vec3 c=h>0.?mix(vec3(.82,.88,.93),vec3(.24,.45,.78),pow(h,.55)):vec3(.24,.26,.17);float s=max(dot(d,normalize(vec3(-.72,.6,.36))),0.);c+=vec3(1.,.9,.7)*pow(s,60.)*4.;gl_FragColor=vec4(c,1.);}'})));const p=new T.PMREMGenerator(rd);scene.environment=p.fromScene(s,0,.1,100).texture;scene.background=new T.Color('#c3d3dd');scene.fog=new T.Fog('#c3d3dd',460,1000)}
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function post(){qScene=new T.Scene();qCam=new T.OrthographicCamera(-1,1,1,-1,0,1);quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;qScene.add(quad);
  addM=new T.ShaderMaterial({uniforms:{t:{value:null},a:{value:1}},vertexShader:VS,fragmentShader:'uniform sampler2D t;uniform float a;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(6.)),a);}',transparent:true,depthTest:false,depthWrite:false});
  outM=new T.ShaderMaterial({uniforms:{m:{value:null},t:{value:null},k:{value:0}},vertexShader:VS,fragmentShader:`uniform sampler2D m,t;uniform float k;const float uE=.66;varying vec2 v;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=mix(texture2D(m,v).rgb,texture2D(t,v).rgb,k)*uE;c=aces(c);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);c=pow(c,vec3(1./2.2));vec2 q=v-.5;c*=1.-dot(q,q)*.22;gl_FragColor=vec4(c,1.);}`,depthTest:false,depthWrite:false})}
function pass(mat,rt){quad.material=mat;rd.setRenderTarget(rt);const a=rd.autoClear;rd.autoClear=false;rd.render(qScene,qCam);rd.autoClear=a;rd.setRenderTarget(null)}
function show(){outM.uniforms.m.value=mv.texture;outM.uniforms.t.value=acc.texture;const t=Math.min(1,n/18);outM.uniforms.k.value=t*t*(3-2*t);pass(outM,null)}
function fast(){if(n||shadowDirty){aim();shadowDirty=false}n=0;cam.clearViewOffset();rd.setRenderTarget(mv);rd.render(scene,cam);show();place()}
let shadowDirty=true;
function sample(){n++;aim(n);cam.setViewOffset(W,H,halton(n,2)-.5,halton(n,3)-.5,W,H);rd.setRenderTarget(smp);rd.render(scene,cam);addM.uniforms.t.value=smp.texture;addM.uniforms.a.value=1/n;pass(addM,acc)}
function loop(t){raf=0;if(!on||manual||gone)return;const live=ctl.update();if(live)moving=true;
  if(moving){moving=false;last=t;fast()}else if(t-last>160&&n<N){const a=performance.now();sample();rd.getContext().flush();show();slow=slow*.8+(performance.now()-a)*.2}
  if(moving||n<N)raf=requestAnimationFrame(loop)}
const kick=()=>{moving=true;if(!raf&&on&&!manual&&!gone)raf=requestAnimationFrame(loop)};
function place(){const v=new T.Vector3();cam.updateMatrixWorld();for(const[u,x,z]of boxes){v.set(x,6.8,z).project(cam);const p=pills[u];p.style.transform=`translate(-50%,-50%) translate(${((v.x+1)/2*W).toFixed(1)}px,${((1-v.y)/2*H).toFixed(1)}px)`;p.style.visibility=v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.1?'':'hidden'}
  const d=cam.position.distanceTo(ctl.target),px=H/(2*d*Math.tan(cam.fov*Math.PI/360))*9;wrap.style.setProperty('--ps',Math.max(9,Math.min(17,px*.31)).toFixed(1)+'px')}
function home(){const a=W/H,v=new T.Vector3();ctl.target.set(a<1?-22:0,0,a<1?-40:4);
  const at=d=>{cam.position.set(ctl.target.x-d*.09,d*.84,ctl.target.z+d*.54);cam.lookAt(ctl.target);cam.updateMatrixWorld()};
  if(a<1)at(165);else for(let d=170;d<330;d+=6){at(d);let x0=9,x1=-9,y0=9,y1=-9;for(const[,x,z]of boxes){v.set(x,4,z).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
    ctl.target.z-=(y1+y0)/2*d*.33;ctl.target.x+=(x0+x1)/2*d*.2;if(x1-x0<1.84&&y1-y0<1.8){at(d);break}}
  ctl.update();kick()}
// true when nothing was drawn, as happens on some faulty graphics drivers
function blank(){show();const g=rd.getContext(),p=new Uint8Array(4),w=g.drawingBufferWidth,h=g.drawingBufferHeight;for(const[x,y]of[[.5,.5],[.3,.4],[.7,.6],[.5,.2]]){g.readPixels(w*x|0,h*y|0,1,1,g.RGBA,g.UNSIGNED_BYTE,p);if(p[0]+p[1]+p[2]>12)return false}return W>0}
function size(){if(gone)return;const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h||w===W&&h===H)return;const first=!W;W=w;H=h;const r=Math.min(devicePixelRatio||1,lite?1:w<700?1.75:2);rd.setPixelRatio(r);rd.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();[mv,smp,acc].forEach(x=>x?.dispose());const O={stencilBuffer:true,type:T.HalfFloatType,encoding:T.LinearEncoding};mv=new T.WebGLRenderTarget(w*r,h*r,{...O,samples:4});smp=new T.WebGLRenderTarget(w*r,h*r,O);acc=new T.WebGLRenderTarget(w*r,h*r,{...O,depthBuffer:false});if(first)home();shadowDirty=true;kick()}
function pick(e){const b=rd.domElement.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const{origin:O,direction:D}=rc.ray;let best=1e9,hit=null;
  for(const[u,x,z,r,w,d]of boxes){const c=Math.cos(r),s=Math.sin(r),px=O.x-x,pz=O.z-z,a=[px*c-pz*s,O.y,px*s+pz*c],q=[D.x*c-D.z*s,D.y,D.x*s+D.z*c],lo=[-w,0,-d],hi=[w,7.6,d];let t0=0,t1=1e9;for(let i=0;i<3;i++){let m=(lo[i]-a[i])/q[i],M=(hi[i]-a[i])/q[i];if(m>M)[m,M]=[M,m];t0=Math.max(t0,m);t1=Math.min(t1,M)}if(t0<t1&&t0<best){best=t0;hit=u}}
  if(hit)return hit;const t=-O.y/D.y;if(t<0)return null;const x=(O.x+D.x*t)/S+CX,y=(O.z+D.z*t)/S+CY;return Object.keys(o.geo).find(u=>inside(o.geo[u],x,y))||null}
return{
  async init(opt){o=opt;T=window.THREE;T.ColorManagement.legacyMode=false;wrap=opt.el;const c=document.createElement('canvas');let gl=null;for(const p of['high-performance','default','low-power'])if(gl=c.getContext('webgl2',{antialias:false,preserveDrawingBuffer:false,powerPreference:p}))break;if(!gl)throw Error('no webgl2');lite=!!opt.lite;
    rd=new T.WebGLRenderer({canvas:c,context:gl});rd.outputEncoding=T.LinearEncoding;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;gl.getExtension('EXT_color_buffer_float');
    scene=new T.Scene();cam=new T.PerspectiveCamera(36,1,6,1200);RB=new T.MeshBasicMaterial({color:'#ffb400',fog:false});RB.color.multiplyScalar(1.7);
    wrap.prepend(c);ctl=new T.OrbitControls(cam,wrap);Object.assign(ctl,{enableDamping:true,dampingFactor:.12,maxPolarAngle:1.38,minDistance:22,maxDistance:360,screenSpacePanning:false,zoomSpeed:.8});ctl.mouseButtons={LEFT:T.MOUSE.ROTATE,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.PAN};ctl.addEventListener('change',()=>{const t=ctl.target,l=Math.hypot(t.x,t.z);if(l>140){t.x*=140/l;t.z*=140/l}t.y=0;kick()});
    chunks();env();light();world();scopeInit();post();
    for(const u of Object.keys(o.units).sort()){const b=document.createElement('button');b.type='button';b.className='pill';b.dataset.u=u;b.onclick=e=>{if(!e.detail)o.onTap(u)};wrap.append(b);pills[u]=b}
    // drags may begin on a label, so taps are resolved here for labels and houses alike
    let sx=-99,sy,du;wrap.addEventListener('pointerdown',e=>{if(!e.isPrimary){sx=-99;return}sx=e.clientX;sy=e.clientY;du=e.target.dataset?.u});wrap.addEventListener('pointerup',e=>{if(e.button===0&&e.isPrimary&&Math.hypot(e.clientX-sx,e.clientY-sy)<6){const u=du||pick(e);if(u)o.onTap(u)}});c.addEventListener('pointermove',e=>{if(!e.buttons&&e.pointerType==='mouse')c.style.cursor=pick(e)?'pointer':'grab'});
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();gone=true;cancelAnimationFrame(raf);raf=0;o.onLost?.()});
    // the graphics card came back: rebuild what lived only on it, at a lighter setting
    c.addEventListener('webglcontextrestored',()=>setTimeout(()=>{try{gone=false;lite=true;N=24;env();scopeU.scopeT.value.needsUpdate=true;mv=smp=acc=null;H=0;size();fast();if(blank())throw Error('blank');o.onBack?.()}catch(e){console.warn(e);gone=true}},300));
    if(innerWidth<900)N=36;if(lite)N=24;size();fast();if(gl.isContextLost()||blank())throw Error('blank picture');new ResizeObserver(size).observe(wrap)},
  labels(fn){for(const u in pills){const p=pills[u],l=fn(u);p.innerHTML='';const em=document.createElement('em');em.textContent=u;p.append(em);if(l.n){const i=document.createElement('i');i.textContent=l.n;em.append(i)}if(l.tag){const s=document.createElement('s');s.textContent=l.tag;const tl=l.tag.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g,'').length;if(tl>6)s.style.fontSize=Math.max(.6,.94*7/(tl+1.5)).toFixed(2)+'em';s.style.background=l.color;p.append(s)}p.classList.toggle('off',!!l.dim);p.classList.toggle('sel',!!l.on);p.setAttribute('aria-label',l.aria);p.title=l.title;const r=ribbons[u];if(r.visible!==!!l.on){r.visible=!!l.on;kick()}}},
  // cols: plot -> marking colour ('' = in scope, unmarked); grey: grey out every plot not listed
  scope(cols,grey){const k=JSON.stringify([cols,grey]);if(k===scopeKey)return;scopeKey=k;scopeU.scopeA.value=grey?1:0;const list=Object.keys(cols);for(const u in edges){const c=cols[u],e=edges[u];e.visible=!!c;if(c)e.material=edgeM[c]??=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(1.5),fog:false})}{const x=scopeCv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1440,1860);x.lineWidth=7;x.lineJoin='round';for(const u of list){x.fillStyle=x.strokeStyle=cols[u]||'#fff';x.beginPath();o.geo[u].forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();x.stroke()}scopeU.scopeT.value.needsUpdate=true}kick()},
  focus(u,low){const b=boxes.find(x=>x[0]===u);if(!b)return;const d=cam.position.clone().sub(ctl.target).setLength(low?95:Math.min(130,cam.position.distanceTo(ctl.target)));ctl.target.set(b[1],0,b[2]+(low?22:0));cam.position.copy(ctl.target).add(d);kick()},
  zoom(f){cam.position.sub(ctl.target).multiplyScalar(f).clampLength(22,360).add(ctl.target);kick()},home,visible(v){on=v;if(v){size();kick()}},
  shot(){return new Promise(r=>{show();const s=rd.domElement,c=cv(s.width,s.height),x=c.getContext('2d'),k=s.width/W,b=wrap.getBoundingClientRect();x.drawImage(s,0,0);x.scale(k,k);x.textAlign='center';x.textBaseline='middle';
    for(const u in pills)for(const p of pills[u].children){if(pills[u].style.visibility)continue;const q=p.getBoundingClientRect(),g=getComputedStyle(p),l=q.left-b.left,t=q.top-b.top;if(p.tagName==='S'){x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(l-1.5,t-1.5,q.width+3,q.height+3,20):x.rect(l,t,q.width,q.height);x.fill()}x.fillStyle=g.backgroundColor;x.beginPath();x.roundRect?x.roundRect(l,t,q.width,q.height,p.tagName==='S'?20:4):x.rect(l,t,q.width,q.height);x.fill();x.fillStyle=g.color;x.font='600 '+g.fontSize+' '+g.fontFamily;x.fillText([...p.childNodes].map(e=>e.textContent).join(' '),l+q.width/2,t+q.height/2+.5)}c.toBlob(r,'image/png')})},
  still(k,p,t){manual=true;if(p){cam.position.set(...p);ctl.target.set(...t);cam.lookAt(ctl.target);cam.updateMatrixWorld()}fast();for(let i=0;i<k;i++)sample();show();place();return rd.domElement.toDataURL('image/jpeg',.95)},info:()=>({calls:rd.info.render,W,H,n}),
  // where every plot and label falls in the current picture, as fractions of it (used for the ready-made picture)
  proj(){const v=new T.Vector3(),r=x=>Math.round(x*1e5)/1e5,f=(x,y,z)=>{v.set(x,y,z).project(cam);return[r((v.x+1)/2),r((1-v.y)/2)]},p={},g={};cam.updateMatrixWorld();for(const[u,x,z]of boxes)p[u]=f(x,6.8,z);for(const u in o.geo)g[u]=o.geo[u].map(([a,b])=>f(X(a),.1,Z(b)));return{p,g}}}})();
