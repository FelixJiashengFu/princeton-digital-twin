// A cloth falls over the rim with a heavier fold at its hem.
function linenTable(ctx,x,z,radius,formal,chairs=7){
  const {k,block,f}=ctx,{at,box,rounded,cyl,shadow}=k;
  at(x,0,z,0,()=>{
    shadow(0,0,4.115,3.958,.018,.612);
    cyl(0,.749,0,radius,radius,.071,formal?0xf5f1e8:0xd49b57,formal?'roof':'paleOak',56);
    if(formal){
      const p=[],ix=[],cols=124;
      for(let j=0;j<5;j++)for(let i=0;i<=cols;i++){
        const t=i*TAU/cols,u=j/4;
        const r=radius-.02+Math.sqrt(u)*.084+u*(.034*Math.cos(t*21)+.027*Math.cos(t*39));
        p.push(r*Math.cos(t),.784-u*.658+.021*u*Math.sin(21*t),r*Math.sin(t));
        const n=j*(cols+1)+i;
        if(i*j)ix.push(n-cols-2,n-1,n,n-cols-2,n,n-cols-1);
      }
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geom.setIndex(ix);geom.computeVertexNormals();
      k.raw(geom,new THREE.MeshStandardMaterial({color:0xeeeae2,side:THREE.DoubleSide,roughness:.98}));
      f.plant(0,0,.343,true,.787,false);
    }else{
      cyl(0,.353,0,.081,.081,.702,0x656466,'metal');
      cyl(0,.036,0,.356,.387,.072,0x454446,'metal');
    }
    for(let i=0;i<chairs;i++)at(0,0,0,TAU*i/chairs,()=>{
      const d=radius+.327;
      if(formal){
        cyl(0,.798,-radius+.241,.137,.123,.024,0xfffcf2,'roof',22);
        k.ring(0,.813,-radius+.241,.097,.003,brass,'metal',0,HALF,0,20);
        for(const v of sides)box(.196*v,.794,-radius+.225,.018,.018,.21,0xb3b1aa,'metal');
        cyl(.138,.858,-radius+.443,.036,.027,.139,0xbbd3db,'glass',10);
      }
      at(0,0,-d,(ctx.random()-.5)*.164,()=>{
        const wood=formal?0xc09663:0xad7444;
        const seat=formal?0x77827b:[0x9e533e,0x677581,0x4b6270][i%3];
        for(const l of sides)for(const v of sides)
          box(l*.234,.224,v*.219,.042,.452,.047,wood,'paleOak',0,-.079*v,.068*l);
        box(0,.419,0,.524,.054,.474,wood,'wood');
        rounded(0,.482,0,.502,.099,.471,seat);
        for(const l of sides)box(l*.239,.692,-.235,.044,.567,.042,wood,'paleOak',0,-.125);
        rounded(0,.806,-.246,.457,.34,.071,seat,'fabric',.108,0,-.122);
        box(0,.963,-.268,.519,.048,.079,wood,'paleOak');
      });
    });
  });
  block(x,z,2*radius+1.245,2*radius+1.245);
}
STUDY_BUILDERS.prospect=function prospect(ctx){
  const {k,a,f,info,block,arch}=ctx,{h,d,w,aw,ad,ah}=info,{W,Z}=a;
  const {box,at,cyl,ring,orb}=k;
  const ivory=0xede4cc,black=0x23201e,gold=0xb48a4e;
  ctx.lightRig=[1.111,.777,.646,.517];ctx.fov=63;
  a.slab(0x865938,'boards',0xe6d8bd,0xb6aaa0);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.144,2.22);
  function trim(len,rear=false){
    a.cornice(0,h-.052,0,len,.355,ivory,'roof',1.242);
    for(let j=0;j<len/.127;j++)box(-len/2+j*.127,h-.331,.174,.07,.119,.096,ivory,'roof');
    if(!rear){
      box(0,.138,.041,len,.276,.108,ivory,'roof');
      box(0,.964,.044,len,.116,.138,ivory,'roof');
    }
  }
  a.sidesAt(s=>{
    trim(d);
    if(s<0){
      for(const t of sides){
        const x=t*4.263;
        a.windowGrid(x,.181,.073,2.064,3.712,4,5,ivory,t+3,.036);
        for(const u of sides)for(let j=0;j<6;j++)
          cyl(x+u*(.838+.071*j),2.04,.187,.038,.063,3.97,j%2?0xe0d4b9:0xf8f4e6,'roof',8);
        a.frames(x,2.043,.149,2.386,3.981,ivory,.093,'roof');
      }
      box(0,.789,.245,2.536,1.578,.49,black,'marble');
      box(0,.643,.494,1.614,1.228,.046,0x151010,'lining');
      box(0,1.59,.256,2.837,.138,.767,black,'marble');
      box(0,.059,.433,2.953,.118,.984,black,'marble');
      for(let j=-4;j<=4;j++)box(j*.171,.334,.623,.019,.479,.029,gold,'metal');
      block(-W+.417,0,1.184,3.119);
      box(0,2.704,.169,2.065,2.001,.14,0x827769,'metal');
      for(let u=0;u<3;u++)a.frames(0,2.704,.238+.028*u,2.289-.107*u,2.176-.105*u,u===1?0x82542f:gold,.079,'metal');
      for(let j=-7;j<=7;j++)orb(j*.126,3.861+.151*Math.cos(j*.297),.253,.098,.082,.077,gold,'metal');
    }else for(const u of [-4.246,0,4.246])f.picture(u,2.341,.077,1.671,1.291,3+Math.round(Math.abs(u)),'landscape');
    for(const t of sides){
      arch.sconce(t*2.381,2.383,.116);
      a.lightCard(t*2.381,2.532,.351,1.68,1.66,0xffc574,0,0,.243);
    }
  });
  ctx.reflect(-W+.261,2.704,0,1.983,1.892,[1,0,0],.931,.571);
  a.ends(s=>{
    trim(w,s>0);
    if(s===1){
      a.archPane(0,3.021,.126,3.001,1.023,.984,'wall',0x985940,false);
      a.archFrame(0,3.021,.193,3.021,1.048,.984,.082,ivory,'roof',false);
    }else{
      a.windowGrid(0,.212,.108,2.371,3.543,4,6,ivory,2,.043);
      for(const t of sides)f.picture(t*3.096,2.232,.09,1.535,.998,3+t,'landscape');
    }
  });
  for(const s of sides)for(const t of sides)linenTable(ctx,s*2.127,t*2.567,.901,true,6);
  for(const z of [-3.039,3.038]){
    ring(0,h-.054,z,.814,.057,ivory,'roof',0,HALF);
    crystalLamp(ctx,0,z,2.951,h,.731);
  }
  // Vestibule: inset oval moulding and the warmer wall finish of the hall.
  const z=Z+ad*.477;
  for(const s of sides){
    at(s*(aw/2-.338),0,z,-s*HALF,()=>{
      box(0,ah*.477,0,ad-.34,ah*.94,.169,0x934d3d,'wall');
      a.cornice(0,ah-.363,.066,ad-.166,.261,ivory,'roof',1.044);
      a.frames(0,2.073,.141,1.891,2.862,ivory,.113,'roof');
      f.picture(0,2.101,.19,1.578,2.511,2+s,'landscape');
    });
  }
  for(let j=0;j<4;j++)ring(0,ah-.421,z,1.51+j*.103,.049,j%2?ivory:gold,'roof',0,HALF);
  ctx.customAnnex=true;
  a.views(['餐厅',.292,5.423,-.802,1.988,-3.354],['壁炉',-1.397,.896,-W,2.201,.087],
    ['圆桌',.19,-.139,2.216,1.004,-2.656],null,['前厅方向',.42,-5.461,-1.163,1.943,5.053]);
};
STUDY_BUILDERS.forbes=function forbes(ctx){
  const {a,info,k,f,block}=ctx,{W,Z}=a,{h,w,d}=info;
  const {box,cyl,at}=k;
  ctx.lightRig=[1.175,.594,.893,.558];ctx.fov=61;
  a.slab(0xc8b18e,'terrazzo',0xf7f3ea,0xeae2cd);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.097,3.3);
  for(let i=-2;i<=2;i++){
    const x=w*.185*i;
    for(let j=-3;j<=3;j++){
      const z=d*.14*j;
      cyl(x,h-.082,z,.119,.119,.067,0xfff6d8,'lit',12);
      a.lightCard(x,h-.112,z,1.314,1.234,0xffe5b4,HALF,0,.316);
    }
  }
  for(let j=-2;j<=2;j++)box(0,h-.192,j*3.872,w,.371,.342,0xddd8cb,'roof');
  for(const s of sides){
    at(s*W,0,0,-s*HALF,()=>{
      a.baysAt(5,d,(u,b,j)=>{
        a.windowGrid(u,.33,.086,b-.771,h-.869,3,2,0xf2eee1,j,.076);
        box(u+b/2,1.921,.153,.461,3.842,.386,0xe6dfd1,'wall');
        box(u,3.527,.231,b-.553,.319,.499,0xe2d6be,'fabric');
      });
    });
    for(let j=0;j<4;j++)linenTable(ctx,s*3.246,-6.711+4.427*j,1.187,false,8);
    for(const t of sides)f.plant(s*5.986,t*8.974,1.826);
    box(s*5.974,1.517,-Z+.487,1.946,3.031,.081,0xb1a78f,'wall');
    f.picture(s*5.949,2.136,-Z+.552,1.394,1.094,s+4,'landscape');
    block(s*5.974,-Z+.412,2.068,.687);
  }
  a.windowGrid(0,.248,-Z+.136,9.092,3.316,8,2,0xe8e3d8,2,.098);
  a.views(['餐厅',0,8.772,1.601,1.644,-7.112],['餐桌',.494,4.699,3.328,.768,2.194],
    ['落地窗',5.751,4.231,W,1.971,2.272]);
};
STUDY_BUILDERS.procter=function procter(ctx){
  const {k,a,f,info,block}=ctx,{h,w,d,bays}=info,{W,Z}=a;
  const {box,cyl,at,beam,ring}=k;
  const oak=0x694327,deep=0x3d261b,rim=0x996843,stone=0xb3a48b;
  a.slab(0x92775c,'boards',false,stone);
  ctx.fov=66;ctx.lightRig=[.897,.667,.689,1.034];
  hammerRoof(ctx,deep,rim,oak,3.713);
  a.sidesAt(()=>{
    a.panels(d,0,2.703,28,deep,oak);
    a.cornice(0,2.858,0,d,.364,rim,'wood');
    a.baysAt(bays,d,(x,b,j)=>{
      a.greatWindow(x,3.196,.083,b*.676,5.787,3,j%3?'clear':'gold',0xb7a28a);
      box(x+b*.5,5.175,.159,.491,5.164,.419,stone,'chalk');
      for(let q=0;q<4;q++)a.archFrame(x+b*(q-1.5)/4,.369,.148,b/4-.277,2.036,.595,.039,rim,'wood');
    });
  });
  a.ends(s=>{
    if(s<0){
      a.panels(w,0,1.791,14,deep,oak);
      box(0,1.925,.087,w,.378,.333,0xcab9a3,'stone');
      a.greatWindow(0,2.456,.142,6.757,9.843,7,'blue',0x8c8173);
      for(const t of sides)gildedFrame(ctx,t*5.043,4.351,.151,1.527,2.492,4+t);
      a.lightCard(0,8.632,.346,10.446,11.561,0xb2c0f1,0,0,.126);
    }else{
      a.greatWindow(0,4.079,.132,5.347,7.857,5,'clear',stone);
      for(const t of sides)at(t*4.733,0,0,0,()=>a.panels(4.712,0,2.755,5,deep,oak));
    }
  });
  for(const s of sides){
    for(let i=0;i<3;i++){
      const z=-8.735+i*8.723;
      f.table(s*3.216,z,1.614,7.179,'dining');
    }
    for(let j=0;j<5;j++){
      const z=(j-2)*5.421,x=s*3.714,y=4.719;
      cyl(x,8.216,z,.021,.021,7.259,bronze,'metal',7);
      ring(x,y,z,.779,.047,bronze,'metal',0,HALF);
      ring(x,y+.173,z,.772,.023,brass,'metal',0,HALF);
      for(let i=0;i<10;i++){
        const angle=i*TAU/10,px=x+.783*Math.sin(angle),pz=z+.783*Math.cos(angle);
        beam([px,y,pz],[x,y+1.622,z],.014,bronze,'metal');
        cyl(px,y+.247,pz,.023,.025,.391,brass,'metal',8);
        k.orb(px,y+.494,pz,.064,.12,.064,0xffe5a1,'lit');
      }
      a.lightCard(x,y+.294,z+.703,2.647,1.453,0xffbc5a,0,0,.169);
    }
  }
  box(0,.114,-Z+1.053,w,.228,2.104,oak,'wood');
  block(0,-Z+1.067,w,2.131);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.119,2.443);
  a.views(['长厅',0,12.885,0,4.481,-9.834],['彩窗',-.128,-5.226,0,6.944,-Z],
    ['长桌',1.069,1.853,3.15,1.091,-1.322],null,['锤梁',0,-9.521,1.685,10.371,-2.492]);
};
