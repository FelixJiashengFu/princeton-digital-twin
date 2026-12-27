function greenFan(seed){
  return canvasMap(1152,640,(g,w,h)=>{
    const r=randomFor(seed);
    g.fillStyle='#ae6d4d';g.fillRect(0,0,w,h);g.translate(w/2,h);
    for(let i=-2;i<=2;i++){
      g.save();g.rotate(i*.597);
      const len=[558,461,494][Math.abs(i)];
      g.beginPath();g.moveTo(0,0);g.lineTo(-122,-len+204);
      g.bezierCurveTo(-198,-len+72,-39,-len,0,-len);
      g.bezierCurveTo(39,-len,198,-len+72,122,-len+204);g.closePath();
      g.fillStyle='#e2f2fa';g.fill();
      for(const [lw,c] of [[42,'#633628'],[29,'#2f3559'],[17,'#cba548'],[11,'#4378b6'],[4,'#e0c758']]){
        g.lineWidth=lw;g.strokeStyle=c;g.stroke();
      }
      g.clip();
      for(let j=-7;j<=7;j++)for(const s of sides){
        g.beginPath();g.moveTo(j*37,0);g.lineTo(j*37+s*.312*len,-len);
        g.strokeStyle='#5f6c8c';g.lineWidth=1.5;g.stroke();
      }
      for(let j=0;j<3141;j++){
        g.fillStyle=r()>.42?'#ffe89738':'#e2e5ff4d';g.fillRect(r()*300-150,-r()*len,3+r()*9,5+r()*5);
      }
      g.beginPath();g.moveTo(-109,-151);g.lineTo(0,-len*.612);g.lineTo(109,-151);
      g.lineWidth=13;g.strokeStyle='#cb4729';g.stroke();
      g.restore();
    }
    roundPath(g,0,0,48);g.fillStyle='#2a2137';g.fill();
    roundPath(g,0,0,23);g.fillStyle='#e0b864';g.fill();
  });
}
function ironFerns(ctx,len,y,z){
  const {box,cyl,orb,curve,at}=ctx.k,metal=0x4a3c30,top=0x806442;
  const n=5;
  for(const v of [.047,.283,1.035])box(0,y+v,z,len,.042,.057,metal,'metal');
  box(0,y+1.076,z,len,.046,.084,top,'metal');
  for(let j=0;j<=n;j++){
    const x=(j/n-.5)*len;
    cyl(x,y+.582,z,.032,.031,1.132,metal,'metal',8);
    cyl(x,y+1.167,z,.024,.071,.116,top,'metal',8);
    orb(x,y+1.237,z,.042,.061,.042,metal,'metal');
    if(j===n)break;
    at(x+len/n/2,y,z,0,()=>{
      const u=len/n*.5;
      curve(archPoints(0,.658,0,u,.388,false,12),.019,metal,'metal');
      box(0,.667,0,.034,.767,.036,metal,'metal');
      for(const s of sides){
        for(let j=0;j<3;j++){
          const l=(1-j*.33)*u;
          curve([[0,.31,0],[s*l*.317,.544,0],[s*l*.732,.675+.093*j,0],[s*l,.703+.146*j,0]],.015,metal,'metal');
          ctx.k.ring(s*l*.67,.631+.112*j,0,.043,.012,top,'metal',0,0,0,10);
        }
        for(let i=0;i<3;i++)curve(archPoints(s*(i+.501)*u/3,.053,0,u/6,.224,true,6),.013,metal,'metal');
      }
    });
  }
}
STUDY_BUILDERS.chancellor=function chancellor(ctx){
  const {k,info,f,a,block}=ctx,{w,h,door}=info;
  const {at,cyl,box,beam,curve,shadow,plane}=k;
  const ap=w*.494,arc=Math.tan(PI/8),ca=Math.cos(PI/8),span=2*ap*arc;
  const peach=0xc6876a,deep=0x44271c,oak=0x864624,rail=0x99572e;
  const gallery=3.782,inner=ap-1.426,eaves=10.381;
  ctx.fov=67;ctx.lightRig=[1.132,.758,.609,.71];
  const fan=k.textured('fanlight',()=>greenFan(info.seed),{unlit:true});ctx.glazing.add(k.finish(fan));
  // Eight-sided herringbone border, concentric courses with no overlapping coplanar faces.
  cyl(0,-.149,0,ap/ca,ap/ca,.298,oak,'boards',8,PI/8);
  for(let i=0;i<33;i++){
    const rad=ap-.128*i;
    // Each board ends at a mitred corner. Do not stack nearly coincident disks.
    for(let j=0;j<8;j++)at(0,0,0,PI*j/4,()=>{
      box(0,-.011,-rad+.064,2*(rad-.064)*arc,.034,.128,i%2?0x75402a:0xca965b,'boards');
    });
  }
  cyl(0,.005,0,4.824/ca,4.824/ca,.009,0x7b9395,'rug',8,PI/8);
  for(let j=-3;j<=3;j++)for(let q=-4;q<=4;q++){
    const x=j*1.389,z=q*1.221+(j%2)*.538;
    if(Math.hypot(x,z)>4.666)continue;
    for(let u=0;u<3;u++)box(x,.01,z,.013,.002,.235,0x987763,'rug',PI*u/3);
  }
  for(let i=0;i<8;i++){
    const angle=PI*i/4;
    at(0,0,0,angle,()=>{
      at(0,0,-ap,0,()=>{
        // Sector sides meet at the apothem. Sector four opens into the vestibule.
        if(i!==4){
          box(0,eaves/2,-.13,span+.141,eaves+.117,.26,peach,'wall');
          a.panels(span,0,.776,8,oak,deep);
          for(const u of [-2.395,-.801,.801,2.395]){
            a.windowGrid(u,.881,.07,.948,2.392,2,5,deep,(i+1)%3,.029);
            box(u,.829,.148,1.104,.089,.335,oak,'wood');
          }
          for(const u of [-1.596,0,1.596])f.shelf(u,.227,.631,2.527,0,.768,false);
        }else{
          box(0,(eaves+3.547)/2,.121,span+.08,eaves-3.547,.269,peach,'wall');
          for(const s of sides){
            box(s*(span+door+.362)/4,1.804,.131,(span-door-.362)/2,3.597,.289,oak,'wood');
            f.shelf(s*2.79,.482,1.09,2.721,0,0,false);
          }
        }
        for(const u of [-2.315,-.786,.786,2.315]){
          const z=i===4?.291:.061;
          a.archFrame(u,4.005,z,1.008,2.17,.584,.109,0xa26042,'wall');
          a.archPane(u,4.07,z+.041,.826,1.949,.551,'sky');
          for(const v of sides)a.archFrame(u+.21*v,4.077,z+.062,.411,1.469,.21,.027,deep,'metal',false);
          k.ring(u,5.737,z+.068,.168,.024,deep,'metal');
          for(let j=1;j<5;j++)box(u,4.069+j*.299,z+.063,.839,.018,.034,deep,'metal');
        }
        const front=i===4?.335:.078;
        a.archPane(0,7.049,front,5.408,2.979,2.871,fan);
        a.archFrame(0,7.029,front+.038,5.498,3.063,2.906,.109,0x8c4c36,'lining');
        a.lightCard(0,8.074,front+.209,7.451,4.828,0xffe0ac,0,0,.139);
        // Concealed roof and a triangulated wooden panel below it.
        const gx=new THREE.BufferGeometry();
        gx.setAttribute('position',new THREE.Float32BufferAttribute([-span/2,eaves,0, span/2,eaves,0, 0,h,ap],3));gx.computeVertexNormals();
        const m=k.finish('radial walnut');m.side=THREE.DoubleSide;m.color.setHex(0x69442e);
        k.raw(gx,m);
        for(let j=1;j<10;j++){
          const t=j/10;
          box(0,eaves+(h-eaves)*t-.051,ap*t,span*(1-t),.091,.098,deep,'lining');
        }
        for(let j=-4;j<5;j++)beam([j*span/10,eaves-.063,0],[0,h-.064,ap],.044,0x4d2e1e,'lining');
        box(0,10.294,.102,span,.207,.271,oak,'wood');
        const convergence=[0,10.673,ap*.312];
        for(const s of sides){
          const u=s*(span/2-.103);
          beam([u,7.02,.167],convergence,.146,deep,'wood',.219);
          beam([u,7.029,.191],[0,h,ap],.174,deep,'wood',.239);
          beam([u,7.031,.208],[s*2.039,9.144,ap*.182],.078,rail,'wood');
          beam([u,eaves-.13,0],[0,h-.107,ap],.139,deep,'wood',.215);
        }
        // Cased corner bookshelves and iron posts.
        const gWidth=2*inner*arc;
        box(0,gallery-.141,.711,span,.282,1.436,deep,'wood');
        box(0,gallery-.112,1.427,gWidth+.063,.168,.112,oak,'wood');
        ironFerns(ctx,gWidth,gallery,ap-inner);
        for(const u of [-1.96,-.65,.65,1.96])box(u,gallery-.273,.723,.121,.19,1.429,oak,'wood');
        at(span/2,0,0,-PI/8,()=>{
          const proj=1.464;
          for(const y of [0,gallery]){
            const hh=y?3.247:3.268;
            for(const t of sides)f.shelf(t*.456,proj*.61,1.634,hh-.822,t*HALF,y+.486,false);
            box(0,y+hh/2,proj+.096,.633,hh,.367,oak,'wood');
            for(let j=0;j<4;j++)a.frames(0,y+hh*(j+.5)/4,proj+.291,.437,hh*.217,rail,.039);
            for(const v of [.064,hh-.129,hh])box(0,y+v,proj*.608,1.276,.121,2.002,rail,'paleOak');
          }
          cyl(0,7.397,proj,.041,.501,.736,rail,'wood',4,PI/4);
          cyl(0,1.747,proj+.276,.071,.086,3.483,0x423530,'metal',12);
          for(const y of [.247,.471,3.358])cyl(0,y,proj+.276,.113,.141,.172,0x725037,'metal');
        });
      });
    });
    const yaw=angle-PI/8,rad=ap/ca-1.059;
    block(-Math.sin(yaw)*rad,-Math.cos(yaw)*rad,1.456,1.726,yaw);
  }
  cyl(0,h-.07,0,.577,.814,.439,deep,'wood',8,PI/8);
  cyl(0,h-.349,0,.42,.19,.395,brass,'metal',8);
  // Conversation groups are arranged around the carpet. Keep the centre open.
  function occasional(x,z,angle,round=false){
    at(x,0,z,angle,()=>{
      shadow(0,0,1.997,1.388,.016,.53);
      if(round)cyl(0,.313,0,.513,.516,.255,0xb37335,'paleOak',28);
      else k.rounded(0,.32,0,1.286,.222,.634,0xb87739,'paleOak',.079);
      for(const s of sides)for(const v of sides)box(s*(round?.285:.539),.12,v*.236,.046,.238,.048,oak,'wood');
    });
    block(x,z,round?1.057:1.281,round?1.057:.661,angle);
  }
  for(const s of sides){
    for(const t of sides){
      const x=s*3.302,z=t*2.092;
      a.wing(x,z,-s*HALF+.247*s*t,0x1d434c,1.105);
      a.wing(x*.616,z*1.603,t>0?PI-s*.456:s*.456,t>0?0x1e444a:0x693129,1.104);
      occasional(x*.66,z*.933,-s*t*PI/4);
    }
    for(const u of [-1.299,1.29]){
      a.wing(s*6.827,u,-s*HALF-s*u*.628,0x552a26,1.006);
      a.wing(u,-6.919,-u*.621,0x713b31,1.036);
    }
    occasional(s*6.428,0,HALF);occasional(s*1.079,-5.553,.066,true);
  }
  occasional(0,-1.524,0,true);
  for(const t of sides)a.wing(t*1.025,-.615,-t*.765+PI,0x23484e,1.029);
  a.views(['八角厅',0,6.901,0,2.919,-4.342],['穹顶',0,2.065,0,12.835,-.184],
    ['藏书角',-3.894,-2.288,-5.668,1.93,-5.237],null,['铁花栏杆',5.446,-1.094,6.712,4.794,-2.236]);
};
