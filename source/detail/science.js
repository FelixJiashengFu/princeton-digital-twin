// Truncate all 30 edges of an icosahedron at 1/3 and 2/3 to get C60.
// This is an educational installation, not a claim about the objects in Frick.
function fullerene(k,x,y,z,r) {
  const phi=(1+Math.sqrt(5))/2,V=[];
  for(const a of sides)for(const b of sides)V.push(vec(0,a,b*phi),vec(a,b*phi,0),vec(a*phi,0,b));
  const near=V.map(p=>V.map((q,i)=>Math.abs(p.distanceTo(q)-2)<1e-6?i:-1).filter(i=>i>=0));
  const sites=V.map((p,i)=>near[i].map(j=>p.clone().lerp(V[j],1/3).normalize().multiplyScalar(r).add(vec(x,y,z))));
  let atoms=0,bonds=0;
  function join(a,b,c){k.beam(a.toArray(),b.toArray(),r*.021,c,'metal');bonds++;}
  for(const [i,ring]of sites.entries())for(const [j,p]of ring.entries()){
    k.orb(p.x,p.y,p.z,r*.061,r*.061,r*.061,0x243742,'metal');atoms++;
    if(i<near[i][j])join(p,sites[near[i][j]][near[near[i][j]].indexOf(i)],0xe79e44);
    for(let a=0;a<j;a++)if(near[near[i][j]].includes(near[i][a]))join(p,ring[a],0x6c9caa);
  }
  k.root.userData.fullerene={atoms,bonds};
}
function exhibitBench(ctx,x,z,angle){
  const {k,f,block}=ctx,{at,box,cyl,orb,ring,beam}=k;
  at(x,0,z,angle,()=>{
    k.shadow(0,0,6.2,2.377);
    box(0,.481,0,3.76,.913,1.017,0x82969a);
    for(let j=-2;j<=2;j++)for(let a=0;a<3;a++){
      box(j*.748,.246+a*.266,.528,.719,.242,.044,0xe3e2d8);
      box(j*.748,.302+a*.266,.564,.274,.023,.03,slate,'metal');
    }
    box(0,.976,0,3.926,.098,1.17,0x344145);
    for(const j of sides)box(j*1.625,1.471,-.287,.036,.913,.046,ink,'metal');
    box(0,1.939,-.281,3.567,.057,.313,slate,'metal');
    box(0,1.896,-.216,3.331,.033,.089,0xfff7da,'lit');
    for(let j=0;j<6;j++){
      const xx=j*.266-1.217,size=j%3;
      const tint=[0x37aeb8,0xda8553,0x66a1c3,0xe0b655,0x668f7e,0x7a8dbc][j];
      const yy=1.036;
      if(size===0){
        orb(xx,yy+.117,.124,.113,.118,.113,0xa5dcee,'glass');
        orb(xx,yy+.09,.124,.096,.084,.096,tint);
      }else{
        cyl(xx,yy+.119,.124,size===1?.042:.098,.112,.235,0x9dd8eb,'glass');
        cyl(xx,yy+.061,.124,size===1?.064:.09,.094,.114,tint);
      }
      if(size!==2)cyl(xx,yy+.265,.124,.034,.041,.151,0x9dd8eb,'glass');
      ring(xx,yy+(size===2?.238:.341),.124,size===2?.098:.037,.008,linen,'solid',0,HALF,0,12);
    }
    // A benchtop model, stand and a screen showing the C60 graph counts.
    box(1.032,1.045,-.037,.542,.042,.299,ink);
    box(1.032,1.293,-.109,.055,.452,.061,ink);
    box(1.032,1.46,-.044,.877,.49,.068,ink);
    k.plane(1.032,1.46,-.007,.811,.428,0xffffff,k.textured('screen',()=>boardMap(ctx.info.id,ctx.info.type,3),{unlit:true}));
    box(1.032,1.045,.292,.561,.023,.154,slate);
    for(let i=0;i<4;i++)box(1.032,1.059,.247+i*.031,.489,.01,.006,0x9eafb0);
    for(let j=0;j<4;j++){
      const a=TAU*j/4;
      beam([.325,1.267,.031],[.325+.146*Math.cos(a),1.267+.152*Math.sin(a),.031+.106*(j%2?1:-1)],.016,brass,'metal');
      orb(.325+.146*Math.cos(a),1.267+.152*Math.sin(a),.031+.106*(j%2?1:-1),.05,.05,.05,0x5c8ca3);
    }
    orb(.325,1.267,.031,.08,.08,.08,ink);
    cyl(.325,1.134,.031,.014,.015,.236,ink,'metal');
    f.book(-1.602,1.028,.034,.08);
  });
  block(x,z,3.953,1.25,angle);
}
function scienceAtrium(ctx){
  const {info,k,arch,f,block}=ctx,{box,beam,cyl,plane}=k;
  const {w,d,h,bays,type}=info,end=-d/2;
  for(const s of sides){
    const x=s*(w/2-1.009);
    for(let i=0;i<bays;i++){
      const z=end+d/bays*(i+.5);
      if(i>0) {
        const a=z-d/bays*.5;
        arch.column(s*(w/2-2.221),a,h,.228,false);
        for(let j=0;j<3;j++)beam([x+s*.784,h*j/3,a],[x-s*.978,h*(j+1)/3,a],.075,0x56727d,'metal');
      }
      if(i%2===0)exhibitBench(ctx,s*(w/2-2.951),z,-s*HALF);
      else f.plant(s*(w/2-2.912),z,2.556);
    }
    for(const hh of [h*.345,h*.675]){
      box(x,hh,0,2.491,.344,d,0x879594);
      const opening=hh<h*.5?-d*.27:d*.339;
      for(const [a,b]of [[-d/2,opening-.928],[opening+.928,d/2]]){
        box(x-s*1.179,hh+.677,(a+b)/2,.051,.95,b-a,0x9cd4e2,'glass');
        box(x-s*1.197,hh+1.192,(a+b)/2,.064,.056,b-a,ink,'metal');
        const count=Math.ceil((b-a)/1.218);
        for(let j=0;j<=count;j++)box(x-s*1.16,hh+.633,a+j/count*(b-a),.054,1.116,.061,slate,'metal');
      }
      box(x,hh-.194,0,.109,.047,d,0xfff5d8,'lit');
    }
    for(const z of [-d*.165,d*.16])f.couch(s*w*.196,z,2.737,-s*HALF,s<0?0x9c4f2b:0x326268);
    for(let i=-1;i<=1;i++)arch.chandelier(s*w*.151,i*d*.304,h*.643,.936,h);
  }
  for(const [z,y]of [[-d*.27,h*.345],[d*.339,h*.675]]){
    box(0,y,z,w-4.361,.344,1.912,0x67767a,'metal');
    for(const s of sides){
      box(0,y+.731,z+s*.944,w-4.418,.97,.042,0x92cad8,'glass');
      box(0,y+1.221,z+s*.944,w-4.418,.078,.078,ink,'metal');
      for(let i=0;i<=15;i++)box((i/15-.5)*(w-4.418),y+.668,z+s*.953,.038,1.167,.04,ink,'metal');
      beam([s*(w/2-2.176),y+2.861,z],[s*(w/2-4.974),y+.13,z],.059,slate,'metal');
    }
  }
  const R=w*.117,Y=h*.476;
  if(type==='chemistry')fullerene(k,0,Y,-.29,R);
  else if(info.id==='428100743')energyMobile(k,Y,R);
  else crystalMobile(k,Y,R*.741);
  const cy=type==='chemistry'?-.29:0;
  for(const s of sides)beam([s*.56*R,Y+.732*R,cy],[s*.56*R,h,cy],.012,ink,'metal');
  for(const i of [1,1.17,1.24])k.ring(0,.019,-.29,R*i,.021,brass,'metal',0,HALF);
  for(let i=0;i<60;i++){
    const a=i*PI/30,x=Math.sin(a)*R*1.13,z=Math.cos(a)*R*1.13-.29;
    box(x,.015,z,.023,.015,i%5?.075:.168,slate,'metal',a);
  }
  f.plaque(0,h*.584,end+.352,4.452,type==='chemistry'?'FRICK CHEMISTRY':ctx.signName,'P R I N C E T O N');
  f.chalk(0,2.281,end+.291,5.719);
  for(const s of sides) {
    f.plant(s*w*.24,end+1.008,2.366);
    for(let j=0;j<3;j++)box(s*(w/2-2.5)-s*j*.28,h*.56,end+.416,.102,h*.86,.34,0xb1bfc0,'metal');
  }
  for(const s of sides)box(s*1.58,.005,0,.034,.012,d,slate,'metal');
}
function astronomyHall(ctx){
  const {k,info,arch,f,block,random}=ctx,{box,cyl,orb,beam,ring}=k,{w,d,h}=info;
  const sky=canvasMap(1536,768,(g,W,H)=>{
    g.fillStyle='#0c1b32';g.fillRect(0,0,W,H);
    for(let i=0;i<2900;i++){
      g.fillStyle=i%3?'#e1e9f9':'#fac995';g.globalAlpha=random()*.81+.19;
      roundPath(g,random()*W,random()*H,random()*(i%19?1.36:3.1));g.fill();
    }
    g.strokeStyle='#668799';g.lineWidth=1;
    for(let i=0;i<14;i++){g.beginPath();g.moveTo(0,i*H/14);g.lineTo(W,i*H/14);g.stroke();}
  });
  k.raw(new THREE.SphereGeometry(w*.544,36,18,0,TAU,0,HALF),new THREE.MeshBasicMaterial({map:sky,side:THREE.BackSide,toneMapped:false}),0,h-.483,0);
  for(const s of sides){
    box(0,h,s*d*.405,w,.124,d*.23,ink);
    box(s*w*.41,h,0,w*.217,.145,d,ink);
  }
  for(let i=0;i<8;i++)k.at(0,h-.51,0,i*PI/8,()=>{
    k.curve(archPoints(0,0,0,w*.531,w*.531,false,32),.071,0x5c7182,'metal');
  });
  for(const s of sides){
    f.shelf(s*(w/2-.512),d*.21,w*.199,2.61,-s*HALF);
    arch.chandelier(s*w*.339,-d*.16,3.39,.55,h);
    f.picture(s*w*.312,2.893,-d/2+.231,2.317,2.797,s+2,'art');
  }
  f.chalk(0,2.46,-d/2+.211,4.591);
  for(let i=1;i<=6;i++)ring(0,.021,0,.52*i,.019,brass,'metal',0,HALF);
  cyl(0,.235,0,.811,1.004,.47,slate,'metal');
  cyl(0,1.126,0,.216,.377,1.572,0x425669,'metal');
  orb(0,1.962,0,.416,.412,.424,brass,'metal');
  for(const a of [0,2*PI/3,4*PI/3])beam([Math.cos(a)*1.216,0,Math.sin(a)*1.216],[0,1.448,0],.087,ink,'metal');
  const p=t=>[.76*t,2.273+.45*t,-.491*t],q=new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),vec(.76,.45,-.491).normalize());
  beam(p(-1.8),p(2.124),.31,linen);
  for(const t of [-1.78,-1.36,0,1.884,2.137])cyl(...p(t),.336,.34,.175,brass,'metal',24,q);
  cyl(...p(2.254),.307,.307,.056,0x1a3944,'metal',24,q);
  beam(p(-2.29),p(-1.773),.109,ink,'metal');
  block(0,0,3.433,3.586);
}
