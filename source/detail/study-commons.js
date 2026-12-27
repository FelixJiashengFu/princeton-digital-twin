function ribbonLight(ctx,x,y,z,len,angle=0,wide=.075){
  ctx.k.at(x,y,z,angle,()=>{
    ctx.k.box(0,0,0,len,.089,wide,0xb3aba3,'metal');
    ctx.k.box(0,-.054,0,len-.035,.027,wide*.91,0xfff7e9,'lit');
    ctx.a.lightCard(0,-.083,0,len*1.381,wide*5.11,0xffedc5,HALF);
  });
}
function whiteboard(ctx,x,y,z,width,height,angle=0){
  const {k,a}=ctx;
  k.at(x,y,z,angle,()=>{
    k.box(0,0,0,width,height,.041,0xf5f4eb,'roof');
    a.frames(0,0,.043,width,height,0xb6b3a9,.041,'metal');
    k.box(0,-height*.491,.083,width,.037,.151,0x92908a,'metal');
    const id=k.textured('discussion board',()=>canvasMap(1280,512,(g,w,h)=>{
      g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);
      const rand=randomFor(ctx.info.seed);
      g.fillStyle='#2c475a';g.font='italic 39px Georgia, serif';
      const lines=['f(x) = a₀ + Σ (aₙ cos nx + bₙ sin nx)','aₙ = (1 / π) ∫ f(x) cos nx dx',
        'bₙ = (1 / π) ∫ f(x) sin nx dx','Sₙ(x) = 4 / π Σ sin(kx) / k'];
      for(let i=0;i<4;i++)g.fillText(lines[i],44+rand()*19,82+i*98);
      g.save();g.translate(950,247);g.lineWidth=3;g.strokeStyle='#8b7f79';
      g.beginPath();g.moveTo(-264,0);g.lineTo(265,0);g.moveTo(0,-177);g.lineTo(0,187);g.stroke();
      for(const j of [1,3,7]){
        g.strokeStyle=j===7?'#ae4531':j===3?'#426476':'#8fb5ad';g.beginPath();
        for(let t=-260;t<=260;t++){
          let f=0;
          for(let q=1;q<=j;q+=2)f+=Math.sin(t*q*.026)/q;
          g.lineTo(t,-130*f+rand()*.432);
        }
        g.stroke();
      }
      g.restore();
    }));
    k.plane(0,0,.029,width-.084,height-.083,0xffffff,id);
    for(let j=0;j<3;j++)k.cyl(.569+.19*j,-height*.491+.038,.093,.012,.011,.151,[0x994638,0x193657,0x393334][j],'solid',8,0,0,HALF);
  });
}
function modernSofa(ctx,x,z,w,angle,color){
  const {k,block}=ctx,{rounded,box,at}=k;
  at(x,0,z,angle,()=>{
    k.shadow(0,0,w*1.48,1.781);
    for(const s of sides)for(const v of sides)box(s*(w*.5-.146),.098,v*.347,.06,.196,.067,0x51372d,'wood');
    rounded(0,.258,0,w,.242,.879,color);
    for(const s of sides)rounded(s*(w/2-.086),.491,.013,.196,.413,.908,color);
    const n=Math.max(1,Math.round(w/.88)),step=(w-.391)/n;
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*step;
      rounded(u,.407,.093,step-.012,.158,.714,color);
      rounded(u,.652,-.313,step-.009,.667,.232,color,'fabric',.161,0,-.141);
      box(u,.443,.449,step-.047,.007,.009,0x847c71,'fabric');
    }
  });
  block(x,z,w,.971,angle);
}
STUDY_BUILDERS.fine=function fine(ctx){
  const {a,k,info,block,f}=ctx,{w,d,h}=info,{Z,W}=a;
  const {box,cyl,at,ring}=k;
  a.slab(0xb4865e,'boards',0xe5e4dd,0xe9e4db);
  ctx.fov=61;ctx.lightRig=[1.076,.456,.721,.455];
  // Suspended rings, continuous runs of ceiling strip lights and exposed beams.
  for(let i=-2;i<=2;i++){
    const z=i*3.029;
    box(0,h-.137,z,w,.274,.307,0xd9d4ce,'roof');
    for(const s of sides)ribbonLight(ctx,s*3.304,h-.294,z,5.283);
    if(i%2){
      ring(0,h-.35,z+1.387,.811,.037,0xfffae3,'lit',0,HALF);
      for(let j=0;j<3;j++)cyl(.803*Math.sin(TAU*j/3),h-.178,z+1.387+.803*Math.cos(TAU*j/3),.007,.007,.356,0x6e6a67,'metal',5);
    }
  }
  for(const s of sides)at(s*W,0,0,-s*HALF,()=>{
    if(s<0)a.windowGrid(0,.882,.063,d-.783,h-1.153,14,2,0x918e85,2);
    else{
      box(0,h/2,.017,d,h,.033,0x796c5e,'ashlar');
      whiteboard(ctx,0,1.713,.082,4.263,1.32);
      for(const v of sides)f.picture(v*4.542,1.844,.096,1.689,1.234,v+4,'landscape');
    }
  });
  at(0,0,-Z,0,()=>{
    box(3.881,h/2,.121,4.934,h,.248,0x867469,'ashlar');
    f.picture(3.897,1.983,.295,.921,1.232,3,'landscape');
    whiteboard(ctx,-2.4,1.811,.107,5.633,1.541);
    box(3.803,.439,.692,3.841,.878,.749,0xb77f4b,'wood');
    box(3.803,.911,.692,3.927,.078,.812,0x392c27,'marble');
    for(let j=-2;j<=2;j++)f.mug(3.491+j*.247,.962,.692);
    f.plant(5.237,.823,1.249,false,.954,false);
  });
  block(3.816,-Z+.701,3.923,.948);
  for(const s of sides){
    readingTable(ctx,s*3.019,-4.279,3.821,1.273,3,0,true,false);
    modernSofa(ctx,s*3.426,4.914,3.014,PI,0x767574);
    modernSofa(ctx,s*3.426,.27,3.014,0,0x656569);
    modernSofa(ctx,s*5.364,2.59,2.173,-s*HALF,0x948171);
    box(s*3.258,.017,2.568,4.37,.032,4.125,0x777d82,'rug');
    f.table(s*3.258,2.561,1.272,1.976,'coffee',HALF,false);
  }
  a.views(['公共厅',-.628,6.127,1.889,1.44,-4.187],['讨论板',3.921,-1.139,W,1.674,.028],
    ['阅读角',-1.014,1.79,-4.12,1.023,3.346],null,['长桌',-.379,-5.734,-3.58,1.188,-4.629]);
};
STUDY_BUILDERS.treehouse=function treehouse(ctx){
  const {a,info,k,random:r,block}=ctx,{w,d,h}=info,{W,Z}=a;
  const {box,cyl,at}=k,steel=0x718086;
  ctx.fov=64;ctx.lightRig=[1.107,.661,.847,.521];
  a.slab(0x444858,'rug',0xdfd2b8,0xd7d7ce);
  // Outward angled glass and the blue, lime and vermilion light well.
  for(const s of sides)at(s*W,0,0,-s*HALF,()=>{
    const n=s<0?3:4;
    a.baysAt(n,d-.441,(u,b,j)=>{
      const slope=(j-(n-1)*.5)*.048;
      at(u,0,.359+Math.abs(j-(n-1)*.5)*.292,slope,()=>{
        a.windowGrid(0,.741,.093,b+.024,h-.852,6,2,steel,j,.063);
        box(0,.371,.159,b,.741,.44,0xe4e0d4,'wall');
        box(0,.751,.182,b,.082,.532,0x777e89,'metal');
        for(const a of sides)box(a*b/2,h/2,.187,.163,h,.272,steel,'metal');
      });
    });
  });
  for(const s of sides)block(s*(W-.455),0,1.096,d);
  at(0,0,-Z,0,()=>{
    a.windowGrid(0,.886,.039,w-.319,h-1.124,14,3,steel,1,.058);
    for(const s of sides)box(s*4.387,h/2,.236,.236,h,.423,steel,'metal');
  });
  at(0,0,Z-.471,PI,()=>{
    for(const s of sides){
      for(let j=0;j<3;j++){
        const c=[0x215c9a,0xb8c92c,0xe2582c][s>0?j:2-j],x=s*(3.121+1.863*j);
        box(x,2.733,.187,1.897,5.496,.161,c,'shell',.089*s);
        box(x+.917,2.743,.326,.072,5.491,.09,steel,'metal');
      }
      box(s*4.928,2.94,.323,5.541,.081,.077,steel,'metal');
    }
  });
  for(let j=0;j<6;j++){
    const x=(j-2.5)*2.443;
    box(x,h-.085,0,.063,.166,d+.077,0xbcb9ae,'metal');
    for(let i=0;i<7;i++){
      const z=(i-3)*2.681+r()*.56,drop=.622+r()*1.977;
      cyl(x,h-drop/2,z,.013,.014,drop,0x59534e,'metal',7);
      cyl(x,h-drop-.352,z,.043,.043,.782,0xfff5cc,'lit',9);
      cyl(x,h-drop+.081,z,.062,.062,.196,0x5a5856,'metal',9);
      a.lightCard(x,h-drop-.362,z+.05,.342,1.694,0xffeaab,0,0,.303);
    }
  }
  for(const s of sides)for(let i=0;i<3;i++)
    readingTable(ctx,s*3.419,-6.934+6.005*i,3.481,2.354,3,(i===1?.094:-.062)*s,true,false);
  a.views(['树屋',-5.937,7.367,1.708,2.131,-5.13],['桌边',-.239,-1.312,3.26,1.031,-.956],
    ['吊灯',-.087,-5.011,-4.708,3.502,-7.973],null,['彩色转角',-.361,4.754,-4.927,1.829,Z]);
};
STUDY_BUILDERS.frist=function frist(ctx){
  const {info,k,a,block,f}=ctx,{w,h,d,ad}=info,{W,Z}=a;
  const {box,cyl,at}=k;
  const level=3.799,timber=0xcb8f4f,plaster=0xf3efe4;
  ctx.fov=61;ctx.lightRig=[1.185,.942,.793,.443];
  a.slab(0xc9bca2,'terrazzo',plaster,plaster);
  at(-W,0,0,HALF,()=>{
    a.baysAt(5,d,(u,v,j)=>{
      a.windowGrid(u,.429,.026,v-.232,h-.726,3,5,0xdce2e3,j,.096);
      box(u+v*.5,h*.5,.033,.26,h,.582,plaster,'wall');
      a.lightCard(u,h*.521,.269,v+1,h,0xfff8e4,0,0,.117);
    });
  });
  a.windowGrid(-1.334,.514,-Z+.091,9.537,h-.836,6,5,0xbcc4c4,2,.085);
  box(2.002,level-.264,0,9.526,.529,d,plaster,'roof');
  box(2.002,level-.031,0,9.523,.082,d,0xc89967,'boards');
  at(-2.73,0,0,HALF,()=>{
    a.panels(d,level,1.018,33,timber,0xe3b477,.026,'paleOak');
    box(0,level+1.109,.146,d,.116,.349,0xf4cb96,'paleOak');
  });
  for(let j=0;j<8;j++){
    const z=(j-3.5)*2.989;
    cyl(-1.439,h/2,z,.323,.321,h,0xd7d9cd,'roof',24);
    block(-1.439,z,.697,.697);
    for(const y of [level-.35,h-.128])ribbonLight(ctx,2.344,y,z,6.421);
    at(W,0,z,-HALF,()=>{
      for(const y of [0,level]){
        a.windowGrid(0,y+.619,.13,2.516,2.435,3,2,0x717d74,'sky');
        box(0,y+.348,.302,2.814,.695,.619,0x906552,'wood');
      }
    });
    if(j>0&&j<7){
      cafeSetting(ctx,-4.213,z,.66,0xb99157,0x455946,4);
      if(j%2)cafeSetting(ctx,2.991,z,.81,0x966139,0x8b4936,5);
    }
  }
  a.simpleDeck('高窗长廊',level,[[2.313,0,6.952,d-1.228],[-2.115,0,.819,d-1.11],[0,0,4.892,1.523]],[
    ['长廊',-2.131,10.334,-2.439,5.112,-9.541],['高窗',-.499,6.853,-W,5.503,2.138],
    ['俯瞰',-2.162,0,-5.226,1.883,-5.164],['木栏杆',.126,-6.468,-2.679,4.653,-2.868],['回望',.12,-9.591,-2.151,5.326,8.511]
  ]);
  ctx.upper[0].voidPoint=[-4.8,0]; // The well is under the west windows, not in the centre.
  ctx.customAnnex=true;
  const z=Z+ad/2;
  for(const s of sides){
    if(s<0)cafeSetting(ctx,-3.378,z,.867,0xa46632,0x575146,5);
    else{
      box(3.851,.532,z,1.286,1.064,4.826,0xb4703d,'wood');
      box(3.851,1.116,z,1.441,.098,4.987,0x484744,'marble');
      for(let i=-3;i<=3;i++)f.mug(3.554,1.163,z+i*.412);
      block(3.851,z,1.479,5.004);
    }
  }
  a.views(['中庭',-4.416,10.533,-2.597,3.152,-7.104],['圆柱',.266,5.217,-1.431,4.832,-.644],
    ['窗边',-5.866,-.427,-4.393,1.12,-4.785]);
};
