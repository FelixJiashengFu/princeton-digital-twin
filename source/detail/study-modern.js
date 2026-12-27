// A folded silver shell in the atrium. The original geometry uses a swept
// section with a varying cross-section. It does not reproduce an artwork.
function silverShell(ctx,x,z){
  const geo=new THREE.BufferGeometry(),points=[],indices=[],N=55,M=44;
  for(let j=0;j<=N;j++){
    const u=j/N*PI,cx=-3.069*Math.cos(u),cy=.021+4.16*Math.sin(u);
    for(let i=0;i<=M;i++){
      const t=i*TAU/M,fold=.137*Math.sin(5*t+2.779*u)+.075*Math.cos(8*t-2.446*u);
      const rad=.731+.726*Math.sin(u)+fold;
      const offset=rad*Math.sin(t)*1.196;
      points.push(cx-Math.cos(u)*offset,cy+Math.sin(u)*offset,Math.cos(t)*rad*1.551+Math.sin(u*2.427)*.731);
      if(i>0&&j>0){
        const a=j*(M+1)+i;
        indices.push(a-M-2,a-1,a,a-M-2,a,a-M-1);
      }
    }
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({color:0x9b9da1,roughness:.362,metalness:.38,side:THREE.DoubleSide});
  localShader(mat,'brushed folded aluminium',`
    vec3 reflected=reflect(normalize(wp-cameraPosition),face);
    float wall=pow(.5+.5*sin(15.*reflected.z-5.*reflected.x),7.);
    float sky=smoothstep(.2,.48,reflected.y);
    float grain=atlasNoise(vec2(wp.y*550.,wp.z*14.));
    diffuseColor.rgb*=.61+.43*grain+.48*sky+.56*wall;
    diffuseColor.rgb+=vec3(.15,.091,.034)*(1.-sky)*wall;`);
  ctx.k.raw(geo,mat,x,0,z,.027,0,0,true).name='Folded shell';
  ctx.k.shadow(x,z,10,7);
  for(const s of sides)ctx.block(x+s*3.064,z,2.519,4.472);
}
STUDY_BUILDERS.icahn=function icahn(ctx){
  const {a,k,block,info}=ctx,{w,d,h}=info,{W,Z}=a;
  const {box,cyl,at,beam}=k;
  const level=5.636,amber=0xd09453,steel=0xa5a8a7;
  a.slab(0xc5ad92,'terrazzo',0xf0eee6,0xd9d5cc);
  ctx.fov=62;ctx.lightRig=[1.164,1.113,.754,.346];
  ctx.reflect(0,.005,0,w,d,[0,1,0],.208,2.446);
  at(W,0,0,-HALF,()=>{
    a.baysAt(3,d-.044,(x,b,j)=>a.windowGrid(x,.135,.076,b,h-.44,6,3,steel,j,.061));
    for(let i=0;i<18;i++){
      const x=(i-8.5)*d/18;
      box(x,h/2,.268,.107,h,.492,0x9b8a7b,'metal',.307);
      for(let r=0;r<2;r++)box(x+.072,3.456+r*4.21,.519,.313,.096,.154,steel,'metal');
    }
    a.lightCard(0,h*.516,.477,d*1.059,h,0xe8fbff,0,0,.212);
  });
  at(-W,0,0,HALF,()=>{
    for(const y of [0,level]){
      a.baysAt(6,d,(x,b,j)=>{
        box(x,2.677+y,.056,b-.064,5.32,.117,0xedeae3,'wall');
        if(j%3===0){
          box(x+.104,1.593+y,.159,1.611,3.192,.121,0xb37440,'paleOak');
          box(x+.675,1.271+y,.252,.052,.717,.077,steel,'metal');
        }else a.windowGrid(x,1.264+y,.211,b-.52,2.619,2,2,0x979996,'sky',.064,0xb1bdbc);
      });
    }
    box(0,level-.201,1.388,d,.402,2.798,0xe9e8dc,'roof');
    a.railing(d,level,2.781,steel,true);
    for(let j=-2;j<=2;j++){
      const px=j*d/5;
      cyl(px,level/2,2.196,.23,.24,level,0xd3d4ce,'wall',14);
      block(-W+2.19,-px,.567,.571);
    }
  });
  for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){
    const x=i*2.261,z=j*2.821;
    cyl(x,h-.018,z,.098,.098,.057,0xfff9eb,'lit',10);
    a.lightCard(x,h-.05,z,1.633,1.631,0xffdead,HALF,0,.296);
  }
  // The gallery curves out into the atrium on its return. Each slice
  // contributes both the curved solid soffit and its inner face.
  const arc=z=>7.289-.105*(z-5.728)**2;
  for(let j=0;j<36;j++){
    const z=-.517+(j+.5)*12.886/36,x=-W+Math.max(2.748,arc(z)),len=x+W;
    const q=Math.atan(-.21*(z-5.728));
    box(-W+len/2,level-.597,z,len,1.194,.359,amber,'paleOak');
    box(x,level-.214,z,.139,2.568,.368/Math.cos(q),amber,'paleOak',q);
    box(x,level+1.093,z,.193,.091,.374/Math.cos(q),0xe9bf8b,'paleOak',q);
    box(x,level-1.533,z,.143,.083,.37/Math.cos(q),0xa76e41,'paleOak',q);
  }
  for(const z of [2.719,5.788,8.713]){
    const x=-W+arc(z)-.663;
    box(x,level+.388,z,.711,.093,1.48,0xd89a5e,'wood');
    for(const t of sides)box(x,level+.186,z+t*.551,.467,.36,.064,steel,'metal');
    k.rounded(x-.041,level+.49,z,.653,.117,.716,0x45382f);
  }
  const x=-W+1.33;
  a.simpleDeck('弧形楼廊',level,[[x,0,2.077,d-.952],[-5.549,5.711,5.677,5.041]],[
    ['中庭',-6.92,-.43,1.473,2.727,-6.119],['装置',x+.624,-4.422,0,2.987,-7.961],
    ['高窗',-3.171,5.184,W,7.361,.334],['弧墙',-5.139,7.563,-1.641,6.231,6.019],
    ['回望',x,-11.148,-6.678,6.881,5.781]
  ]);
  silverShell(ctx,-.791,-8.666);
  for(let j=0;j<3;j++)for(const s of sides)cafeSetting(ctx,s*3.693,-3.181+j*3.872,.81,0xf6f4e9,0xeff0ed,5);
  for(const s of sides)cafeSetting(ctx,s*2.387,8.517,.912,0xf3f4ee,0xffffff,5);
  at(0,0,-Z,0,()=>{
    a.windowGrid(0,1.234,.086,13.143,h-2.235,9,5,0xa1a5a7,1);
    for(const s of sides)box(s*6.813,h/2,.174,.401,h,.614,0xd7d5c5,'wall');
  });
  ctx.customAnnex=true;
  for(const s of sides)modernSofa(ctx,s*3.964,Z+info.ad/2,3.223,-s*HALF,s>0?0xcd783f:0x747f86);
  a.views(['中庭',1.218,10.827,-.394,4.123,-6.727],['银灰曲面',.116,-4.128,-.738,3.362,-8.691],
    ['玻璃幕墙',3.524,6.423,8.258,5.325,1.764],null,['木质弧墙',4.991,-1.192,-2.944,5.883,4.726]);
};
function aggregate(ctx){
  const mat=ctx.k.finish('aggregate');
  mat.userData.scan=['plaster',.628,2.03,.006];
  localShader(mat,'exposed aggregate',`
    float chip=atlasNoise(surf*119.);
    float fine=atlasNoise(surf*331.);
    diffuseColor.rgb*=.48+.56*chip+.55*fine;
    diffuseColor.rgb+=.042*step(.805,chip);
    diffuseColor.rgb*=.70+.30*smoothstep(0.,.83,wp.y);`);
}
STUDY_BUILDERS.museum=function artMuseum(ctx){
  const {a,k,f,block,info}=ctx,{W,Z}=a,{w,d,h}=info;
  const {box,at,cyl,beam,ring,shadow}=k;
  const bronze=0x2b261f,walnut=0xa56839,pale=0xc68a4a,gray=0x75685e;
  const level=4.526;
  aggregate(ctx);
  a.slab(0xaea196,'terrazzo',0x6c5951,gray);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.127,3.6);
  ctx.fov=67;ctx.lightRig=[.933,.471,.582,1.11];
  ctx.onLight=({practical,daylight})=>{
    practical[0].position.set(.372,6.551,-.917);practical[0].intensity=93*(1.42-.271*daylight);
    practical[1].position.set(1.761,3.011,4.327);
  };
  // A central cruciform monitor flares toward the gallery below.
  const sz=4.351;
  for(const s of sides){
    box(0,7.591,s*(Z+sz)*.5,w,1.681,Z-sz,gray,'aggregate');
    box(s*(W+sz)/2,7.597,0,W-sz,1.679,sz*2,gray,'aggregate');
    for(let j=0;j<2;j++){
      at(0,0,0,j*HALF,()=>{
        box(sz*.822*s,h-1.236,0,.174,3.21,sz*2,pale,'paleOak',0,0,s*.494);
        for(let i=0;i<5;i++)box(s*(sz*.656+i*.271),h-.192-i*.532,0,.046,.024,sz*2,walnut,'paleOak');
        box(s*2.865,h-.377,0,.073,.111,5.843,0xffe4b7,'lit');
        a.lightCard(s*3.262,h-1.034,0,6.984,2.839,0xffb56a,0,-s*HALF,.414);
      });
    }
  }
  box(0,h-.126,0,5.884,.165,5.884,0xbde4ff,'sky');
  for(let j=0;j<2;j++)at(0,0,0,j*HALF,()=>{
    box(0,7.634,0,.367,.752,8.876,walnut,'paleOak');
    for(let t=-3;t<=3;t++)cyl(0,7.238,t*1.047,.061,.061,.05,0xffecd8,'lit');
  });
  for(const s of sides){
    const px=s*(W-1.379);
    box(px,level-.197,0,2.789,.417,d,0x9a6035,'paleOak');
    at(px-s*1.335,level,0,-s*HALF,()=>{
      box(0,-.412,0,d,.863,.178,walnut,'paleOak');
      box(0,1.054,0,d,.133,.189,pale,'paleOak');
      for(let j=0;j<142;j++){
        const u=d*(j/142-.5);
        box(u,.534,0,.021,1.072,.025,bronze,'metal',0,0,j%2?.076:-.076);
      }
    });
    at(s*W,0,0,-s*HALF,()=>{
      for(const y of [.91,5.187])a.windowGrid(0,y,.076,d-.471,y<2?3.083:2.951,12,1,bronze,s+2);
    });
    for(const t of sides){
      const x=s*(sz+.289),z=t*(sz+.236);
      box(x,3.429,z,.681,6.924,.697,gray,'aggregate');
      block(x,z,.751,.738);
    }
    for(const t of [-1,0,1])at(s*(W-.438),0,t*6.353,-s*HALF,()=>{
      box(0,1.776,0,3.893,3.558,.162,0xe7ddcf,'wall');
      f.picture(0,1.817,.106,2.192,1.662,4+s+t,'art');
      ribbonLight(ctx,0,3.603,.531,2.273);
    });
  }
  const z=-Z+1.552;
  box(0,level-.141,z,w-5.174,.29,3.074,walnut,'boards');
  box(0,level-.386,z+1.481,w-5.328,.885,.248,walnut,'paleOak');
  a.railing(w-5.324,level,z+1.557,bronze,false);
  for(const s of sides){
    box(s*5.625,2.216,-Z+.149,5.66,4.437,.312,gray,'aggregate');
    f.picture(s*5.59,2.126,-Z+.343,2.534,2.38,4+s,'art');
  }
  f.picture(.143,6.193,-Z+.329,3.369,2.461,3,'art');
  // Stairs terminate at the cross-gallery. The public floor switch is used
  // to move between levels without claiming a measured circulation route.
  atriumStair(ctx,-5.448,-4.733,0,level,25,7.033,HALF,0x49413a);
  block(-5.448,-4.733,1.74,8.427);
  const mid=W-1.351;
  a.simpleDeck('展廊上层',level,[[0,z,w-1.102,2.593],...[1,-1].map(s=>[s*mid,0,1.969,d-1.093])],[
    ['展厅',0,z+.949,1.147,1.355,1.732],['采光井',mid,.433,0,h-.302,.483],
    ['楼梯',-mid,-5.363,-4.314,1.223,-1.531],['画作',1.141,z+.449,0,6.193,-Z],
    ['木廊',mid,8.274,-4.61,4.316,-5.414]
  ]);
  for(let i=-2;i<=2;i++)for(const s of sides)for(let j=0;j<3;j++){
    const x=i*2.247,z=s*(5.37+j*2.442);
    cyl(x,6.741,z,.136,.131,.118,bronze,'metal',10);
    cyl(x,6.673,z,.088,.088,.032,0xfff5df,'lit');
  }
  box(1.374,.432,-.595,1.807,.864,1.793,0xd0bfb0,'marble');
  shadow(1.374,-.595,3.975,3.838);
  for(let j=0;j<5;j++)ring(1.374,1.73,-.595,.831-.043*j,.076,j%2?0xa57b43:0x574a3b,'metal',.88*j,.391*j,0,56);
  block(1.374,-.595,1.847,1.837);
  for(const s of sides){
    const x=s*3.319;
    box(x,.456,6.853,2.914,.147,.626,walnut,'paleOak');
    for(const v of sides)box(x+v*1.071,.198,6.853,.089,.396,.536,bronze,'metal');
    block(x,6.853,2.944,.686);
  }
  a.views(['展廊',-1.21,8.713,.469,3.428,-3.779],['采光井',-.467,1.643,.021,h,.09],
    ['雕塑',-.565,1.711,1.374,1.743,-.595],null,['悬挑廊',2.763,-5.059,-5.831,3.971,-1.772]);
};
