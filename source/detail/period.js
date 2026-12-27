// Repeated carved wood, plaster vault and lighting details used in the
// historic halls. The portraits below are imaginary, unsigned oil studies.
function oilStudy(seed){
  if(paintedFaces){
    // An original, fictional 4x3 contact sheet. Crop within each cell to
    // prevent neighbouring paint from bleeding into the gilded frames.
    const map=canvasMap(312,416,g=>{g.fillStyle='#462f22';g.fillRect(0,0,312,416);});
    const fill=()=>{
      const w=paintedFaces.naturalWidth/4,h=paintedFaces.naturalHeight/3;
      map.image.getContext('2d').drawImage(paintedFaces,(seed%4)*w+4,Math.floor(seed%12/4)*h+4,w-8,h-8,0,0,312,416);
      map.needsUpdate=true;
    };
    if(paintedFaces.naturalWidth)fill();
    else paintedFaces.addEventListener('load',fill,{once:true});
    return map;
  }
  const rand=randomFor(seed*137+81);
  return canvasMap(384,512,(g,w,h)=>{
    const bg=g.createRadialGradient(164,205,60,188,214,298);
    bg.addColorStop(0,['#776046','#5a5552','#806745','#675e52'][seed%4]);bg.addColorStop(1,'#170f11');
    g.fillStyle=bg;g.fillRect(0,0,w,h);g.translate(w/2+rand()*35-17,143+rand()*45);g.rotate((rand()-.5)*.31);g.scale(.88+rand()*.23,.85+rand()*.33);
    if(seed%2)g.scale(-1,1);
    function daub(x,y,rx,ry,tilt,c){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,tilt,0,TAU);g.fill();
    }
    const gray=seed%3===0;
    const coat=['#513829','#29272a','#302625','#494236','#182729','#5a3931'][seed%6];
    daub(7,229,159,181,.04,coat);
    daub(-6,131,48,62,-.28,'#c0ab84');
    daub(16,33,46,70,-.13,'#714536');
    daub(8,-10,64,78,-.22,gray?'#9c8a75':'#322428');
    daub(-14,1,54,68,-.05,'#a96944');
    daub(-30,3,36,54,-.11,'#d29967');
    daub(-43,-13,10,5,.09,'#5a3529');daub(-13,-12,17,6,.19,'#5a3529');
    daub(-45,0,8,25,.35,'#e0af78');
    daub(-24,30,23,3,-.09,'#734839');
    daub(-43,42,21,12,.44,'#c3936c');
    daub(7,-68,52,18,.24,gray?'#d4c1a0':'#241c1e');
    if(seed%4===1)daub(-16,48,37,36,.12,'#b1a289');
    if(seed%4===3)daub(24,-51,61,27,.32,'#452d25');
    daub(16,114,73,16,-.42,'#e4d7bc');
    daub(-12,101,49,14,.27,'#d7c6a9');
    daub(-11,122,24,11,0,'#342728');
    daub(37,222,39,142,.44,coat);
    daub(-82,212,23,143,-.26,'#3a302f');
    if(seed%3!==2)daub(-13,265,65,23,-.24,'#af7356');
    daub(100,244,47,103,.65,'#211e1f');
    for(let i=0;i<27500;i++){
      g.fillStyle=rand()<.55?'#20151a10':'#ffd48810';
      g.fillRect(rand()*w-w/2,rand()*h-178,2+rand()*5,1+rand()*6);
    }
  });
}
function gildedFrame(ctx,x,y,z,width,height,seed,style='oil'){
  const {k,a}=ctx;
  k.box(x,y,z,width+.18,height+.18,.094,0x58311c,'wood');
  for(const [off,depth,c] of [[.172,.064,0xa96d25],[.11,.096,0xddac55],[.058,.072,0x814829],[.02,.064,0xdfb667]])
    a.frames(x,y,z+depth,width+off,height+off,c,.051,'metal');
  const id=seed%15;
  k.plane(x,y,z+.055,width,height,0xffffff,k.textured(style+id,()=>style==='oil'?oilStudy(id):panelMap(id,style)));
  k.box(x,y-height/2-.059,z+.137,width*.182,.048,.021,0xe6bd68,'metal');
}
function barrelRoof(ctx,base,rise,color,trim){
  const {k,info,a}=ctx,{Z,W}=a;
  const crown=base+rise,span=1.638,run=W-span,steps=24,bays=4;
  const {box,curve,at}=k;
  // Cove quadrants join the flat central coffer. Use continuous normals and
  // real lunette recesses for the overhead light that rakes the end wall.
  box(0,crown+.08,0,2*span+.11,.162,2*Z,color,'roof');
  for(const s of sides){
    const verts=[],faces=[];
    const point=(u,v)=>{
      const t=HALF*u;
      const cove=rise*Math.cos(t);
      const z=2*Z*(v-.5),x=span+run*Math.sin(t);
      const q=Math.cos(v*bays*TAU);
      const lift=Math.max(0,-q)*Math.sin(t)**5*.821;
      return [s*x,base+cove+lift,z];
    };
    for(let i=0;i<=steps;i++)for(let j=0;j<=80;j++){
      verts.push(...point(i/steps,j/80));
      const v=i*81+j;
      if(i*j)faces.push(v-82,v-1,v,v-82,v,v-81);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,roughness:.94});
    k.raw(geo,m);
    for(let j=0;j<5;j++)box(s*(span+.124*j),crown-.069-.018*j,0,.141,.127+(.081*(j%2)),2*Z,trim,'roof');
    for(let i=0;i<bays;i++){
      const z=2*Z*((i+.5)/bays-.5),path=[];
      for(let j=0;j<=36;j++){
        const t=j/36,q=Math.sin(t*PI);
        const v=(i+.5+.431*Math.cos(PI*t))/bays;
        const p=point(1-.627*q,v);p[1]-=.021;path.push(p);
      }
      curve(path,.077,trim,'roof');
      at(s*(W-.027),0,z,-s*HALF,()=>{
        a.archPane(0,base+.023,.061,1.473,.913,.849,'lining',0x462315,false);
        a.archFrame(0,base+.016,.138,1.526,.917,.853,.071,0x76452a,'wood',false);
        a.lightCard(0,base+.593,.254,3.887,2.961,0xffe3bb,0,0,.248);
      });
    }
    // Both half-round ends are plastered and have a central recessed lunette.
    at(0,0,s*(Z-.331),s>0?PI:0,()=>{
      const path=[];
      for(let j=-steps;j<=steps;j++){
        const t=HALF*j/steps;
        path.push([run*Math.sin(t)+Math.sign(t)*span,base+rise*Math.cos(t),0]);
      }
      const sh=new THREE.Shape();sh.moveTo(-W,base-.077);
      for(const p of path)sh.lineTo(p[0],p[1]);
      sh.lineTo(W,base-.088);sh.closePath();
      k.raw(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide}));
      curve(path,.078,trim,'roof');
      a.archPane(0,base-.01,.085,2.376,1.148,1.137,'wood',0x46291e,false);
      a.archFrame(0,base,.102,2.451,1.221,1.184,.079,0x94755f,'wood',false);
      for(const u of [1.613,1.732,1.851,1.969])
        curve(archPoints(0,base,.107,u,2.316,false,22),.037,trim,'roof');
      a.lightCard(0,base+.691,.217,9.87,4.44,0xffefcb,0,0,.368);
    });
  }
  for(let j=-2;j<=2;j++)k.ring(0,crown-.024,j*3.131,.369,.043,0xe4d8c7,'roof',0,HALF);
}
function crystalLamp(ctx,x,z,height,ceiling,size=1){
  const {k,a}=ctx;
  k.at(x,height,z,0,()=>{
    const len=ceiling-height,c=0xc79c58;
    k.cyl(0,len*.5,0,.023,.023,len,0x4b423a,'metal');
    for(const [y,r] of [[.05,.114],[.34,.21],[.63,.109],[.876,.159],[1.3,.214],[1.411,.151]]){
      k.orb(0,y*size,0,r*size,r*size,r*size,c,'metal');
      k.cyl(0,y*size,0,r*size*1.42,r*size*1.35,.046,c,'metal',20);
    }
    for(let tier=0;tier<2;tier++){
      const n=tier?6:10,r=size*(tier?.52:.874),y=(.28+.48*tier)*size;
      for(let j=0;j<n;j++){
        k.at(0,y,0,TAU*j/n,()=>{
          k.curve([[0,0,0],[r*.28,-.068,0],[r*.62,-.107,0],[r*.9,-.061,0],[r,.056,0],[r,.141,0]],.022,c,'metal');
          k.cyl(r,.144,0,.091,.046,.068,c,'metal');
          k.cyl(r,.283,0,.028,.029,.22,linen,'lit');
          k.orb(r,.418,0,.032,.087,.032,0xffe2a4,'lit');
          for(let i=1;i<=7;i++){
            const t=i/8;
            k.orb(r*(1-t),.061+(1.142*size-y)*t-.167*Math.sin(t*PI),0,.032,.052,.032,0xf1dabc,'metal');
          }
          k.orb(r*.81,-.189,0,.039,.122,.039,0xe9d5ac,'metal');
          a.lightCard(r,.402,.048,.67,.83,0xffaf4c,0,0,.36);
        });
      }
    }
  });
}
function carvedPew(k,len,c=0x824320,shade=0x542813,cap=true){
  k.shadow(0,0,len*1.421,1.146,.014,.51);
  k.box(0,.433,.017,len,.086,.52,c,'paleOak');
  k.box(0,.468,.216,len,.031,.057,c,'wood');
  k.box(0,.686,-.226,len,.541,.074,c,'wood',0,-.093);
  k.box(0,.951,-.252,len+.012,.063,.107,shade,'paleOak');
  k.cyl(0,.989,-.258,.038,.038,len+.036,c,'paleOak',12,0,0,HALF);
  const n=Math.ceil(len/1.9);
  for(let j=0;j<=n;j++){
    const x=len*(j/n-.5);
    k.box(x,.221,.014,.112,.417,.438,shade,'wood');
    k.box(x,.076,.018,.146,.152,.617,c,'wood');
    k.box(x,.504,-.212,.111,.963,.178,c,'paleOak',0,-.086);
    if(!cap||j!==0&&j!==n)continue;
    k.box(x,.542,0,.097,.215,.543,c,'wood');
    k.curve([[x,.644,.256],[x,.653,.083],[x,.699,-.084],[x,.824,-.167],[x,.974,-.184]],.051,c,'paleOak');
    k.orb(x,.976,-.225,.083,.091,.117,c,'paleOak');
    k.orb(x,.591,.243,.069,.082,.062,c,'wood');
    k.cyl(x,.603,.242,.026,.026,.138,brass,'metal',10,0,0,HALF);
  }
}

STUDY_BUILDERS.faculty=function faculty(ctx){
  const {k,info,block,a}=ctx,{W,Z}=a,{h,w,d}=info;
  const deep=0x492719,oak=0x673821,rail=0x874c2d,cream=0xf1efeb,base=5.89;
  const {at,box,cyl,plane,shadow}=k;
  a.slab(0x957256,'floor',false,deep,deep);
  ctx.lightRig=[.979,.921,.786,.836];ctx.fov=60;
  ctx.onLight=({ambient,daylight})=>{ambient.color.setHex(0xaab6dd).lerp(atlasColor(0xe9efff),daylight);};
  const tile=k.textured('angled tile',()=>{
    const tile=canvasMap(512,512,(g,w,h)=>{
      g.fillStyle='#897560';g.fillRect(0,0,w,h);
      g.save();g.translate(256,256);g.rotate(PI/4);
      const size=512/Math.SQRT2,r=randomFor(221);
      for(let a=-2;a<2;a++)for(let b=-2;b<2;b++){
        g.fillStyle=(a+b)%2===0?'#b59973':'#8a5039';
        g.fillRect(size*a+1,size*b+1,size-2,size-2);
      }
      g.restore();
      for(let i=0;i<64000;i++){
        g.fillStyle=r()>.5?'#ffe6a518':'#42260e15';g.fillRect(w*r(),h*r(),r()*4,4*r());
      }
    },true);
    tile.repeat.set(w/.716,d/.716);return tile;
  },{roughness:.287});
  plane(0,.006,0,w,d,0xffffff,tile,0,-HALF);
  barrelRoof(ctx,base,2.55,cream,0xddcfba);
  function wall(len,count,rear=false){
    const n=len/count;
    if(!rear){
      a.panels(len,0,1.12,Math.round(len/.682),oak,rail);
      a.panels(len,1.144,4.14,Math.round(len/.846),deep,oak);
    }else{
      for(const s of sides)at(s*(W+info.door*.5+.13)/2,0,0,0,()=>{
        a.panels(W-info.door/2-.13,0,1.2,4,oak,rail);
        a.panels(W-info.door/2-.13,1.2,4.13,3,deep,oak);
        gildedFrame(ctx,0,3.102,.21,1.674,2.381,s+2);
      });
    }
    box(0,5.494,.086,len,.669,.26,oak,'wood');
    a.cornice(0,5.912,0,len,.47,deep,'wood',1.113);
    a.cornice(0,5.347,0,len,.367,oak,'paleOak',.77);
    for(let j=0;j<Math.round(len/.224);j++)box(j*.224-len/2+.105,5.65,.326,.131,.158,.189,rail,'paleOak');
    for(let j=1;j<count;j++){
      const x=n*j-len/2;
      if(rear&&Math.abs(x)<2.26)continue;
      for(const t of sides){
        const p=x+t*.211;
        cyl(p,3.22,.202,.127,.158,4.03,rail,'wood',18);
        for(let v=-3;v<=3;v++)cyl(p+.132*Math.sin(v*.42),3.168,.212+.132*Math.cos(v*.42),.012,.012,3.7,oak,'wood',6);
        for(const y of [1.171,1.292,4.991,5.099])cyl(p,y,.204,.166,.181,.104,deep,'wood',16);
        box(p,5.186,.194,.412,.167,.41,rail,'paleOak');
        box(p,.557,.149,.384,1.114,.412,oak,'wood');
      }
    }
  }
  a.sidesAt(side=>{
    wall(d,5);
    a.baysAt(5,d,(x,b,j)=>{
      for(const u of sides)for(const v of sides)
        gildedFrame(ctx,x+.619*u,3.139+v*.851,.198,.941,1.389,(j*5+(u+1)/2+v+1+(side>0?4:0))%12);
      a.lightCard(x,3.19,.459,b*.867,5.21,0xfca555,0,0,.079);
    });
  });
  a.ends(s=>{
    wall(w,3,s===1);
    if(s>0){a.panels(w*.315,3.64,1.58,4,deep,oak);return;}
    for(const t of sides)gildedFrame(ctx,t*3.55,3.216,.196,2.036,3.11,t===1?11:0);
    a.windowGrid(0,1.02,.231,2.238,4.489,6,10,deep,0,.034);
    for(const t of sides)for(let j=0;j<6;j++)cyl(t*(1.01+j*.077),3.214,.293,.043,.058,4.438,j%2?0xdbb997:0xa7805a,'fabric',8);
    a.lightCard(0,3.77,.57,5.19,6.58,0xfff2c9,0,0,.202);
    box(0,.172,1.002,4.306,.344,1.588,oak,'wood');
    for(const t of sides)box(t*1.698,.089,1.995,.917,.179,.396,rail,'wood');
    ctx.f.chair(0,1.016,0,deep,.344);box(0,1.446,.826,.619,.647,.109,deep,'wood');
    a.frames(0,1.459,.895,.51,.562,rail,.044);
  });
  block(0,-Z+1.158,4.33,2.154);
  for(const s of sides)for(let i=0;i<3;i++)for(const z of [-3.42,2.577]){
    const x=s*(2.244+i*.979),length=5.56;
    at(x,0,z,-s*HALF,()=>carvedPew(k,length,0x90522d,0x713918));
    block(x,z,.674,length+.132);
  }
  const top=0x945531;
  at(0,0,-.414,0,()=>{
    shadow(0,0,2.7,15.6);
    box(0,.781,0,1.334,.092,11.42,top,'paleOak');
    box(0,.713,0,1.249,.063,11.381,0x703612,'wood');
    for(const z of [-5.06,-2.531,0,2.531,5.06]){
      box(0,.369,z,.777,.661,.254,rail,'wood');
      box(0,.081,z,1.123,.162,.441,rail,'wood');
      for(const s of sides)box(s*.364,.393,z,.143,.566,.343,rail,'wood');
      for(let j=-3;j<=3;j++)box(.078*j,.37,z,.041,.563,.296,deep,'wood');
    }
    // Long soft highlight from the end window in the polished table.
    a.lightCard(0,.833,-2.689,1.266,7.81,0xaed7ff,-HALF,0,.073);
  });
  block(0,-.414,1.334,11.42);
  ctx.reflect(0,.009,0,w,d,[0,1,0],.142,2.5);
  ctx.reflect(0,.829,-.414,1.33,11.416,[0,1,0],.253,1.7);
  crystalLamp(ctx,0,-2.51,4.152,h,.93);
  crystalLamp(ctx,0,4.711,4.219,h,.88);
  a.views(['议事厅',0,7.996,0,2.817,-5.723],['木席',1.408,-.076,-3.622,1.637,-4.611],
    ['吊灯',0,6.029,0,5.082,-2.32],null,['回望',1.214,-6.475,0,2.488,6.725]);
};
